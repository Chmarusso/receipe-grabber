// Shared link → stored recipe. Every call runs on the device: treg for the
// post, OpenRouter (DeepSeek) for the recipe and its table. The table image is
// captured by the screen that renders it (see app/share.tsx).
import { engineerTable, extractRecipe, type Recipe } from './recipe'
import { newId, saveRecipe, storeCover, storeMockCover } from './storage'
import { canonicalUrl, fetchPost, platformOf } from './treg'

export type Step = 'post' | 'recipe' | 'table' | 'cover' | 'image' | 'save'

export const STEPS: { key: Step; label: string }[] = [
  { key: 'post', label: 'Reading the video: caption, tags, transcript' },
  { key: 'recipe', label: 'Writing the recipe' },
  { key: 'table', label: 'Building the engineer’s table' },
  { key: 'cover', label: 'Saving the cover' },
  { key: 'image', label: 'Drawing the table image' },
  { key: 'save', label: 'Storing on this phone' }
]

// The first Instagram or YouTube link in whatever the share sheet handed over.
export function supportedLinkIn(text: string): string | null {
  const links = text.match(/https?:\/\/[^\s<>"']+/gi) || []
  const link = links.find((candidate) => platformOf(candidate))
  return link ? canonicalUrl(link) : null
}

export async function buildRecipe(
  url: string,
  { mock, onStep }: { mock: boolean; onStep: (step: Step) => void }
): Promise<Recipe> {
  const id = newId()

  onStep('post')
  const post = await fetchPost(url, mock)
  if (!post.caption && !post.transcript) {
    throw new Error('Couldn’t read this video (private, deleted, or the providers are busy). Try again later.')
  }

  onStep('recipe')
  const { extracted, costUsd: extractCost } = await extractRecipe(post, mock)
  // Model tags first, then the post's hashtags; "side dish" and #sidedish are one tag.
  const seen = new Set<string>()
  const tags = [...extracted.tags, ...post.tags]
    .filter((tag) => {
      const key = tag.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, 12)

  let table = { markdown: '', rows: [] as Recipe['table'], costUsd: 0 }
  if (extracted.isRecipe && extracted.ingredients.length) {
    onStep('table')
    table = await engineerTable(extracted, mock)
  }

  onStep('cover')
  // Mock mode still downloads the video's own thumbnail when there is one.
  const coverFile = mock
    ? (await storeCover(id, post.coverUrls, '')) || (await storeMockCover(id))
    : await storeCover(id, post.coverUrls, post.url)

  const recipe: Recipe = {
    id,
    createdAt: Date.now(),
    sourceUrl: post.url,
    platform: post.platform,
    author: post.author,
    ...extracted,
    tags,
    tableMarkdown: table.markdown,
    table: table.rows,
    coverFile,
    tableImageFile: '',
    caption: post.caption,
    transcript: post.transcript,
    costUsd: post.costMicro / 1e6 + extractCost + table.costUsd
  }
  // Saved now so nothing is lost if the image step fails; saved again after.
  await saveRecipe(recipe)
  return recipe
}
