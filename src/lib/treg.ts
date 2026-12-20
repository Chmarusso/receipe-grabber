// Calls treg straight from the device: POST https://treg.to/call/<tool> with the
// agent token. Ported from tether's apps/cli/examples/lib/sources.mjs (its
// Instagram and YouTube branches), which did the same through the treg CLI.
import { config } from './config'
import { mockTreg } from './mock'

export type TregAnswer = { result: any; costMicro: number }

export class TregError extends Error {}

async function call(
  tool: string,
  request: { body?: object; query?: Record<string, string> },
  mock: boolean
): Promise<TregAnswer | null> {
  if (mock) return mockTreg(tool)
  if (!config.tregToken) throw new TregError('Missing treg token (EXPO_PUBLIC_TREG_TOKEN).')
  const query = new URLSearchParams(request.query || {}).toString()
  const response = await fetch(`${config.tregUrl}/call/${tool}${query ? `?${query}` : ''}`, {
    method: request.body ? 'POST' : 'GET',
    headers: {
      'X-Treg-Token': config.tregToken,
      'X-Treg-Client': 'recipe-grabber-ios',
      ...(request.body ? { 'content-type': 'application/json' } : {})
    },
    body: request.body ? JSON.stringify(request.body) : undefined
  })
  const costMicro = Number(response.headers.get('x-treg-cost-micro') || 0)
  const text = await response.text()
  // treg's own refusals (bad token, cap reached) carry X-Treg-Error.
  if (response.headers.get('x-treg-error') || response.status === 401 || response.status === 403) {
    throw new TregError(`treg refused ${tool} (HTTP ${response.status}): ${text.slice(0, 200)}`)
  }
  if (!response.ok) return null // the provider had nothing: not fatal, failed calls aren't billed
  try {
    return { result: JSON.parse(text), costMicro }
  } catch {
    return null
  }
}

// The longest string under any of `keys`, anywhere in an answer: routed tools
// are served by different providers, each with its own shape.
export function longestAt(value: any, keys: string[], depth = 0): string {
  if (!value || typeof value !== 'object' || depth > 8) return ''
  let best = ''
  for (const [key, child] of Object.entries(value)) {
    const found =
      typeof child === 'string' && keys.includes(key) ? child : longestAt(child, keys, depth + 1)
    if (found.length > best.length) best = found
  }
  return best
}

// The first http(s) string under any of `keys`, breadth-first (top-level wins).
function firstUrlAt(value: any, keys: string[]): string {
  const queue: any[] = [value]
  for (let seen = 0; queue.length && seen < 2000; seen++) {
    const node = queue.shift()
    if (!node || typeof node !== 'object') continue
    for (const [key, child] of Object.entries(node)) {
      if (keys.includes(key)) {
        const candidate = Array.isArray(child) ? child[0] : child
        if (typeof candidate === 'string' && /^https?:\/\//.test(candidate)) return candidate
      }
      if (child && typeof child === 'object') queue.push(child)
    }
  }
  return ''
}

export function transcriptOf(result: any): string {
  if (!result) return ''
  const segments = result.output?.data?.segments
  if (Array.isArray(segments)) return segments.map((s: any) => s.text).join(' ')
  return longestAt(result, ['transcript', 'text'])
    .replace(/^WEBVTT.*$/m, '')
    .replace(/^\d{2}:\d{2}[:.\d]* --> .*$/gm, '')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

export function hashtagsOf(text: string, listed: unknown[] = []): string[] {
  const fromText = text.match(/#[\p{L}\p{N}_]+/gu) || []
  const all = [...fromText, ...listed.filter((tag): tag is string => typeof tag === 'string')]
  return [...new Set(all.map((tag) => tag.replace(/^#/, '').trim().toLowerCase()).filter(Boolean))].slice(0, 30)
}

// ---- Links ---------------------------------------------------------------

export type Platform = 'instagram' | 'youtube'

const INSTAGRAM = /instagram\.com\/(reel|reels|p|tv)\/([\w-]+)/i
const YOUTUBE = [
  /youtube\.com\/shorts\/([\w-]{11})/i,
  /youtube\.com\/live\/([\w-]{11})/i,
  /youtube\.com\/(?:watch|embed\/|v\/)(?:\?(?:.*&)?v=)?([\w-]{11})/i,
  /youtu\.be\/([\w-]{11})/i
]

export function youtubeId(url: string): string | null {
  for (const pattern of YOUTUBE) {
    const id = url.match(pattern)?.[1]
    if (id) return id
  }
  return null
}

export function platformOf(url: string): Platform | null {
  if (!/^https?:\/\//i.test(url)) return null
  if (INSTAGRAM.test(url)) return 'instagram'
  if (/(^|\.|\/)(youtube\.com|youtu\.be)\//i.test(url) && youtubeId(url)) return 'youtube'
  return null
}

// Canonical form without tracking parameters (igsh=, si=, t=…), which some
// providers choke on. Shorts stay Shorts; everything else is watch?v=.
export function canonicalUrl(url: string): string {
  const instagram = url.match(INSTAGRAM)
  if (instagram) {
    const kind = instagram[1].toLowerCase() === 'reels' ? 'reel' : instagram[1].toLowerCase()
    return `https://www.instagram.com/${kind}/${instagram[2]}/`
  }
  const id = youtubeId(url)
  if (id) {
    return /\/shorts\//i.test(url)
      ? `https://www.youtube.com/shorts/${id}`
      : `https://www.youtube.com/watch?v=${id}`
  }
  return url
}

export const platformName = (platform: Platform) => (platform === 'youtube' ? 'YouTube' : 'Instagram')

// ---- Posts ---------------------------------------------------------------

export type Post = {
  url: string
  platform: Platform
  caption: string
  tags: string[]
  transcript: string
  // Cover candidates, best first: the video's own thumbnail.
  coverUrls: string[]
  author: string
  costMicro: number
}

export async function fetchPost(rawUrl: string, mock: boolean): Promise<Post> {
  const platform = platformOf(rawUrl)
  if (!platform) throw new Error('Only Instagram and YouTube links are supported.')
  const url = canonicalUrl(rawUrl)
  return platform === 'youtube' ? fetchYouTube(url, mock) : fetchInstagram(url, mock)
}

// Caption, hashtags, transcript and cover of a reel or post (~$0.0035).
async function fetchInstagram(url: string, mock: boolean): Promise<Post> {
  const [detail, spoken] = await Promise.all([
    call('treg.instagram.post.detail', { body: { url } }, mock),
    call('scrapecreators.x.v2-instagram-media-transcript', { query: { url } }, mock)
  ])
  const caption = longestAt(detail?.result, ['caption', 'description', 'text'])
  const listed = detail?.result?.raw?.[0]?.hashtags || detail?.result?.output?.hashtags || []
  const thumbnail = firstUrlAt(detail?.result, [
    'thumbnail',
    'display_url',
    'thumbnail_url',
    'thumbnail_src',
    'cover',
    'image_url',
    'photos'
  ])
  return {
    url,
    platform: 'instagram',
    caption,
    tags: hashtagsOf(caption, listed),
    transcript: transcriptOf(spoken?.result),
    coverUrls: thumbnail ? [thumbnail] : [],
    author: longestAt(detail?.result, ['owner_username', 'user_posted', 'username']),
    costMicro: (detail?.costMicro || 0) + (spoken?.costMicro || 0)
  }
}

// Title, description, keywords and transcript of a video or Short (~$0.0015–0.003).
// The cover is YouTube's own thumbnail, which needs no call: the vertical frame
// for Shorts, then the largest landscape one that exists.
async function fetchYouTube(url: string, mock: boolean): Promise<Post> {
  const id = youtubeId(url)!
  const [detail, spoken] = await Promise.all([
    call('treg.youtube.video.detail', { body: { url } }, mock),
    call('anyapi.youtube.video_transcript', { body: { url } }, mock)
  ])
  const title = longestAt(detail?.result, ['title'])
  const description = longestAt(detail?.result, ['description'])
  const caption = [title, description].filter(Boolean).join('\n\n')
  const keywords = detail?.result?.raw?.rows?.[0]?.keywords ?? detail?.result?.output?.keywords
  const listed = Array.isArray(keywords)
    ? keywords
    : typeof keywords === 'string' && keywords
      ? keywords.split(',')
      : []
  const isShort = /\/shorts\//.test(url)
  const thumbs = ['maxresdefault', 'sddefault', 'hqdefault'].map((name) => `https://i.ytimg.com/vi/${id}/${name}.jpg`)
  return {
    url,
    platform: 'youtube',
    caption,
    tags: hashtagsOf(caption, listed),
    transcript: transcriptOf(spoken?.result),
    coverUrls: isShort ? [`https://i.ytimg.com/vi/${id}/oardefault.jpg`, ...thumbs] : thumbs,
    author: longestAt(detail?.result, ['channel', 'author', 'channel_name']),
    costMicro: (detail?.costMicro || 0) + (spoken?.costMicro || 0)
  }
}
