// Recipes live on the device only: Documents/recipes/<id>/ holds recipe.json,
// cover.jpg and table.png.
import { Asset } from 'expo-asset'
import { Directory, File, Paths } from 'expo-file-system'
import type { Recipe } from './recipe'

const root = () => {
  const dir = new Directory(Paths.document, 'recipes')
  if (!dir.exists) dir.create({ intermediates: true })
  return dir
}

export const recipeDir = (id: string) => {
  const dir = new Directory(root(), id)
  if (!dir.exists) dir.create({ intermediates: true })
  return dir
}

export const newId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export async function saveRecipe(recipe: Recipe) {
  const file = new File(recipeDir(recipe.id), 'recipe.json')
  if (!file.exists) file.create()
  await file.write(JSON.stringify(recipe, null, 2))
}

export async function loadRecipe(id: string): Promise<Recipe | null> {
  const file = new File(root(), id, 'recipe.json')
  if (!file.exists) return null
  try {
    return withFileUris(JSON.parse(await file.text()))
  } catch {
    return null
  }
}

export async function listRecipes(): Promise<Recipe[]> {
  const recipes: Recipe[] = []
  for (const entry of root().list()) {
    if (!(entry instanceof Directory)) continue
    const recipe = await loadRecipe(entry.name)
    if (recipe) recipes.push(recipe)
  }
  return recipes.sort((a, b) => b.createdAt - a.createdAt)
}

export function deleteRecipe(id: string) {
  const dir = new Directory(root(), id)
  if (dir.exists) dir.delete()
}

// The app container's path changes between installs/updates on iOS, so files
// are stored by name and resolved to a full URI on load.
function withFileUris(recipe: Recipe): Recipe {
  const resolve = (name: string) => {
    if (!name) return ''
    const file = new File(root(), recipe.id, name.split('/').pop()!)
    return file.exists ? file.uri : ''
  }
  return { ...recipe, coverFile: resolve(recipe.coverFile), tableImageFile: resolve(recipe.tableImageFile) }
}

export const fileUri = (id: string, name: string) => {
  const file = new File(root(), id, name)
  return file.exists ? file.uri : ''
}

// The cover: the video's own thumbnail (candidates best first), else the
// page's og:image, which Instagram and YouTube give link-preview crawlers.
// Returns the stored file name or ''.
export async function storeCover(id: string, urls: string[], postUrl: string): Promise<string> {
  const target = new File(recipeDir(id), 'cover.jpg')
  const candidates = async function* () {
    yield* urls
    yield await ogImage(postUrl)
  }
  for await (const candidate of candidates()) {
    if (!candidate) continue
    try {
      if (target.exists) target.delete()
      await File.downloadFileAsync(candidate, target)
      if (target.exists && (target.size ?? 0) > 1000) return 'cover.jpg'
    } catch {}
  }
  return ''
}

export async function storeMockCover(id: string): Promise<string> {
  const asset = await Asset.fromModule(require('../../assets/mock-cover.jpg')).downloadAsync()
  const target = new File(recipeDir(id), 'cover.jpg')
  if (target.exists) target.delete()
  new File(asset.localUri!).copySync(target)
  return 'cover.jpg'
}

// A captured view (react-native-view-shot temp file) moved into the recipe folder.
export function storeTableImage(id: string, tmpUri: string): string {
  const target = new File(recipeDir(id), 'table.png')
  if (target.exists) target.delete()
  new File(tmpUri).moveSync(target)
  return 'table.png'
}

async function ogImage(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'facebookexternalhit/1.1', Accept: 'text/html' }
    })
    const html = (await response.text()).slice(0, 600000)
    for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
      if (!/(property|name)=["'](og:image|twitter:image)["']/i.test(tag)) continue
      const image = tag.match(/content=["']([^"']+)["']/i)?.[1]
      if (image) return image.replace(/&amp;/g, '&')
    }
  } catch {}
  return ''
}

// App settings (mock mode), kept next to the recipes.
export type Settings = { mock: boolean }

export async function loadSettings(fallback: Settings): Promise<Settings> {
  const file = new File(Paths.document, 'settings.json')
  if (!file.exists) return fallback
  try {
    return { ...fallback, ...JSON.parse(await file.text()) }
  } catch {
    return fallback
  }
}

export async function saveSettings(settings: Settings) {
  const file = new File(Paths.document, 'settings.json')
  if (!file.exists) file.create()
  await file.write(JSON.stringify(settings))
}
