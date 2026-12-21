// Turns a post (caption, hashtags, transcript) into a structured recipe, then
// into a Cooking-for-Engineers table, with two DeepSeek calls via OpenRouter.
import { languageName } from './i18n'
import { chat } from './openrouter'
import type { Platform, Post } from './treg'

export type Ingredient = { quantity: string; item: string; note?: string; group?: string }
export type Product = { name: string; kind: 'equipment' | 'brand' | 'store-bought'; note?: string }
export type TableRow = { quantity: string; ingredient: string; action: string; header: boolean }

export type Recipe = {
  id: string
  createdAt: number
  sourceUrl: string
  platform?: Platform
  author: string
  isRecipe: boolean
  title: string
  summary: string
  servings: string
  totalTime: string
  ingredients: Ingredient[]
  products: Product[]
  instructions: string[]
  tips: string[]
  tags: string[]
  // The Cooking-for-Engineers table: the model's Markdown and its parsed rows.
  tableMarkdown: string
  table: TableRow[]
  // Files in this recipe's folder on the device ('' when missing).
  coverFile: string
  tableImageFile: string
  // What the post said, kept for reference.
  caption: string
  transcript: string
  costUsd: number
}

export type Extracted = Pick<
  Recipe,
  | 'isRecipe'
  | 'title'
  | 'summary'
  | 'servings'
  | 'totalTime'
  | 'ingredients'
  | 'products'
  | 'instructions'
  | 'tips'
  | 'tags'
>

const EXTRACT_SYSTEM = `You extract recipes from cooking videos (Instagram reels, YouTube videos and Shorts). You get the post's caption (for YouTube: title and description), its hashtags and the video's spoken transcript.
Answer with one JSON object and nothing else:
{
  "isRecipe": boolean,         // false if the post has no dish to cook (ad, "recipe in bio" teaser with no details, vlog)
  "title": string,             // the dish, plain words, sentence case, max 60 chars, no emoji/hashtags/account names
  "summary": string,           // one sentence describing the dish
  "servings": string,          // e.g. "4" or "" if unknown
  "totalTime": string,         // e.g. "35 min" or "" if unknown
  "ingredients": [{"quantity": string, "item": string, "note": string, "group": string}],
                               // quantity with unit ("200 g", "1 tsp", "" if not given); group = component ("Dough", "Sauce") or ""
  "products": [{"name": string, "kind": "equipment" | "brand" | "store-bought", "note": string}],
                               // tools/equipment (air fryer, bundt pan), named brands, and store-bought shortcuts (jarred marinara)
  "instructions": [string],    // ordered steps, short imperative sentences, temperatures and times kept
  "tips": [string],            // substitutions, warnings, serving and storage advice from the post; [] if none
  "tags": [string]             // 3-8 lowercase tags: cuisine, course, diet, main ingredient
}
Rules: use only what the caption and transcript say. Never invent quantities: leave quantity "" when unknown. Write every text field in {LANGUAGE}, translating from the caption and transcript when they use another language. If it is not a recipe, give title + summary and empty lists.`

export async function extractRecipe(post: Post, mock: boolean) {
  const user = [
    `Post: ${post.url}${post.author ? ` by @${post.author}` : ''}`,
    post.tags.length ? `Hashtags: ${post.tags.map((t) => `#${t}`).join(' ')}` : '',
    `--- Caption:\n${post.caption || '(none)'}`,
    `--- Transcript:\n${post.transcript || '(none)'}`
  ]
    .filter(Boolean)
    .join('\n\n')
  const { text, costUsd } = await chat(
    [
      { role: 'system', content: EXTRACT_SYSTEM.replace('{LANGUAGE}', languageName) },
      { role: 'user', content: user }
    ],
    { json: true, mock, purpose: 'extract' }
  )
  return { extracted: normalize(parseJson(text)), costUsd }
}

// Models sometimes wrap JSON in a ```json fence despite response_format.
function parseJson(text: string): any {
  const body = text.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1] ?? text
  const start = body.indexOf('{')
  const end = body.lastIndexOf('}')
  try {
    return JSON.parse(body.slice(start, end + 1))
  } catch {
    throw new Error('The model did not return valid JSON.')
  }
}

const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const list = (value: unknown) => (Array.isArray(value) ? value : [])

export function normalize(raw: any): Extracted {
  const kinds = ['equipment', 'brand', 'store-bought']
  return {
    isRecipe: raw?.isRecipe !== false,
    title: cleanTitle(str(raw?.title)) || 'Untitled recipe',
    summary: str(raw?.summary),
    servings: str(String(raw?.servings ?? '')),
    totalTime: str(raw?.totalTime),
    ingredients: list(raw?.ingredients)
      .map((i: any) => ({
        quantity: str(i?.quantity),
        item: str(i?.item),
        note: str(i?.note) || undefined,
        group: str(i?.group) || undefined
      }))
      .filter((i) => i.item),
    products: list(raw?.products)
      .map((p: any) => ({
        name: str(p?.name),
        kind: (kinds.includes(p?.kind) ? p.kind : 'equipment') as Product['kind'],
        note: str(p?.note) || undefined
      }))
      .filter((p) => p.name),
    instructions: list(raw?.instructions).map(str).filter(Boolean),
    tips: list(raw?.tips).map(str).filter(Boolean),
    tags: list(raw?.tags).map(str).filter(Boolean).slice(0, 8)
  }
}

const cleanTitle = (title: string) =>
  title
    .replace(/\p{Extended_Pictographic}|#\S+/gu, '')
    .replace(/["“”„«»]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)

// The user's Cooking-for-Engineers prompt, verbatim.
const TABLE_PROMPT = `You are a recipe formatter. Convert any given recipe (ingredients + instructions) into the exact clean tabular format popularized by Cooking for Engineers.

Rules:
- Output ONLY the table. No introduction, no explanations, no life story, no extra text before or after.
- Use a clean Markdown table.
- Left side: quantities + ingredients, grouped by the step in which they are used.
- Right side (or spanning columns): the short action/step that uses that group of ingredients.
- Keep the language extremely concise (just the essential verb + key details).
- Preserve original quantities and units. Do not change them unless the user asks to scale.
- If the recipe has multiple stages (e.g. dough + filling + assembly), make clear separate sections with bold headers.
- Make the table visually scannable: ingredients aligned under the step that uses them.

Preferred table structure (adapt as needed):

| Quantity | Ingredient              | Step / Action                          |
|----------|-------------------------|----------------------------------------|
| ...      | ...                     | **Prep**                               |
| 200 g    | flour                   | mix dry ingredients                    |
| 1 tsp    | salt                    |                                        |
| 50 g     | sugar                   |                                        |
|          |                         | **Wet mixture**                        |
| 2        | eggs                    | whisk together                         |
| 100 ml   | milk                    |                                        |
| 80 g     | melted butter           |                                        |
|          |                         | **Combine & finish**                   |
|          | all above               | mix wet into dry, do not overmix       |
|          |                         | bake 180°C for 25–30 min               |

Now convert the following recipe into that exact format:

[PASTE RECIPE HERE]`

export function recipeAsText(recipe: Extracted) {
  return [
    recipe.title,
    recipe.servings ? `Serves ${recipe.servings}` : '',
    '',
    'Ingredients:',
    ...recipe.ingredients.map(
      (i) =>
        `- ${[i.quantity, i.item].filter(Boolean).join(' ')}${i.note ? ` (${i.note})` : ''}${i.group ? ` [${i.group}]` : ''}`
    ),
    '',
    'Instructions:',
    ...recipe.instructions.map((step, n) => `${n + 1}. ${step}`)
  ].join('\n')
}

export async function engineerTable(recipe: Extracted, mock: boolean) {
  const { text, costUsd } = await chat(
    [
      { role: 'system', content: `Write the table in ${languageName}.` },
      { role: 'user', content: TABLE_PROMPT.replace('[PASTE RECIPE HERE]', recipeAsText(recipe)) }
    ],
    { mock, purpose: 'table' }
  )
  const markdown = text.replace(/^```\w*\n?|```$/gm, '').trim()
  return { markdown, rows: parseTable(markdown), costUsd }
}

// Markdown table → rows. The header row and the |---| rule are skipped; a row
// whose only content is a **bold** action is a section header.
export function parseTable(markdown: string): TableRow[] {
  const rows: TableRow[] = []
  const lines = markdown.split('\n').map((line) => line.trim()).filter((l) => l.startsWith('|'))
  const isRule = (line: string) => /^\|[\s:|-]+\|?$/.test(line)
  // Everything above the |---| rule is the column header row (in any language).
  const ruleAt = lines.findIndex(isRule)
  for (const trimmed of lines.slice(ruleAt + 1)) {
    if (isRule(trimmed)) continue
    const cells = trimmed.replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim())
    const [quantity = '', ingredient = '', ...rest] = cells
    let action = rest.join(' | ').trim()
    const bold = /^\*\*(.+)\*\*$/.exec(action)
    const header = !!bold && !quantity && !ingredient
    if (bold) action = bold[1]
    if (quantity === '...' && ingredient === '...') {
      if (action) rows.push({ quantity: '', ingredient: '', action, header: true })
      continue
    }
    if (!quantity && !ingredient && !action) continue
    rows.push({ quantity, ingredient: ingredient.replace(/\*\*/g, ''), action, header })
  }
  return rows
}
