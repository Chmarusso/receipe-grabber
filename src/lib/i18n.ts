// UI strings in English and Polish. The phone's first preferred language
// decides (read once: on iOS it can't change while the app runs). Recipes are
// written in the same language, whatever language the video is in.
import { getLocales } from 'expo-localization'

export type Lang = 'en' | 'pl'

export const lang: Lang = getLocales()[0]?.languageCode === 'pl' ? 'pl' : 'en'

// For the model prompts.
export const languageName = lang === 'pl' ? 'Polish' : 'English'

// Polish has three plural forms: 1 przepis, 2–4 przepisy, 5+ przepisów (but 12–14 przepisów, 22–24 przepisy).
function polishPlural(n: number, one: string, few: string, many: string) {
  if (n === 1) return one
  const last = n % 10
  const lastTwo = n % 100
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many
}

const en = {
  recipes: 'Recipes',
  mock: 'Mock',
  useMock: 'Use mock data',
  linkError: 'Paste an Instagram reel or a YouTube video link.',
  placeholderMock: 'Reel link, or empty for the sample',
  placeholder: 'Paste an Instagram or YouTube link',
  grab: 'Grab',
  grabLabel: 'Grab recipe',
  recipeCount: (n: number) => `${n} ${n === 1 ? 'recipe' : 'recipes'}`,
  emptyTitle: 'No recipes yet',
  emptyBody: 'In Instagram or YouTube, tap Share on a video and choose Recipe Grabber.',
  pasteLink: 'Paste a link',
  servesCount: (n: string) => `Serves ${n}`,
  ingredientCount: (n: number) => `${n} ${n === 1 ? 'ingredient' : 'ingredients'}`,
  noFullRecipe: 'No full recipe in this post',

  unsupportedTitle: 'That link isn’t supported',
  unsupportedBody:
    'Recipe Grabber reads Instagram reels and posts, YouTube videos and Shorts. Share one from the app, or paste its link.',
  backToRecipes: 'Back to recipes',
  making: 'Making your recipe',
  failed: 'Couldn’t make a recipe',
  tryAgain: 'Try again',
  steps: {
    post: 'Reading the video: caption, tags, transcript',
    recipe: 'Writing the recipe',
    table: 'Building the engineer’s table',
    cover: 'Saving the cover',
    image: 'Drawing the table image',
    save: 'Storing on this phone'
  },
  unreadable: 'Couldn’t read this video (private, deleted, or the providers are busy). Try again later.',
  unsupportedLink: 'Only Instagram and YouTube links are supported.',

  notFound: 'Recipe not found',
  deleteTitle: 'Delete recipe?',
  deleteBody: (title: string) => `“${title}” and its images will be removed from this phone.`,
  cancel: 'Cancel',
  delete: 'Delete',
  time: 'Time',
  serves: 'Serves',
  source: 'Source',
  notRecipe:
    'This video doesn’t give ingredients or steps (often “recipe in bio”). Its caption and transcript are saved below.',
  ingredients: 'Ingredients',
  products: 'Products & tools',
  kinds: { equipment: 'Tool', brand: 'Brand', 'store-bought': 'Store-bought' },
  stepsTitle: 'Steps',
  tips: 'Tips',
  table: 'Engineer’s table',
  shareTable: 'Share table image',
  openOn: (platform: string) => `Open on ${platform}`,
  captionTranscript: 'Caption & transcript',
  caption: 'Caption',
  transcript: 'Transcript',
  deleteRecipe: 'Delete recipe',
  saved: (date: string, cost: number) => `Saved ${date} · $${cost.toFixed(4)}`,
  back: 'Back',

  tableHead: { qty: 'Qty', ingredient: 'Ingredient', step: 'Step' }
}

const pl: typeof en = {
  recipes: 'Przepisy',
  mock: 'Demo',
  useMock: 'Użyj danych testowych',
  linkError: 'Wklej link do rolki z Instagrama albo filmu z YouTube.',
  placeholderMock: 'Link albo puste pole dla przykładu',
  placeholder: 'Wklej link z Instagrama lub YouTube',
  grab: 'Pobierz',
  grabLabel: 'Pobierz przepis',
  recipeCount: (n) => `${n} ${polishPlural(n, 'przepis', 'przepisy', 'przepisów')}`,
  emptyTitle: 'Nie masz jeszcze przepisów',
  emptyBody: 'W Instagramie lub YouTube kliknij Udostępnij przy filmie i wybierz Recipe Grabber.',
  pasteLink: 'Wklej link',
  servesCount: (n) => `Porcje: ${n}`,
  ingredientCount: (n) => `${n} ${polishPlural(n, 'składnik', 'składniki', 'składników')}`,
  noFullRecipe: 'W tym poście nie ma pełnego przepisu',

  unsupportedTitle: 'Ten link nie jest obsługiwany',
  unsupportedBody:
    'Recipe Grabber czyta rolki i posty z Instagrama oraz filmy i Shorts z YouTube. Udostępnij film z aplikacji albo wklej jego link.',
  backToRecipes: 'Wróć do przepisów',
  making: 'Tworzę przepis',
  failed: 'Nie udało się zrobić przepisu',
  tryAgain: 'Spróbuj ponownie',
  steps: {
    post: 'Czytam film: opis, tagi, transkrypcję',
    recipe: 'Piszę przepis',
    table: 'Układam tabelę przepisu',
    cover: 'Zapisuję okładkę',
    image: 'Rysuję obrazek tabeli',
    save: 'Zapisuję w telefonie'
  },
  unreadable: 'Nie udało się odczytać filmu (prywatny, usunięty albo dostawcy są zajęci). Spróbuj później.',
  unsupportedLink: 'Obsługiwane są tylko linki z Instagrama i YouTube.',

  notFound: 'Nie znaleziono przepisu',
  deleteTitle: 'Usunąć przepis?',
  deleteBody: (title) => `„${title}” i jego obrazy zostaną usunięte z telefonu.`,
  cancel: 'Anuluj',
  delete: 'Usuń',
  time: 'Czas',
  serves: 'Porcje',
  source: 'Źródło',
  notRecipe:
    'Ten film nie podaje składników ani kroków (często „przepis w bio”). Opis i transkrypcja są zapisane niżej.',
  ingredients: 'Składniki',
  products: 'Produkty i sprzęt',
  kinds: { equipment: 'Sprzęt', brand: 'Marka', 'store-bought': 'Gotowy produkt' },
  stepsTitle: 'Kroki',
  tips: 'Porady',
  table: 'Tabela przepisu',
  shareTable: 'Udostępnij obrazek tabeli',
  openOn: () => 'Otwórz oryginalny film',
  captionTranscript: 'Opis i transkrypcja',
  caption: 'Opis',
  transcript: 'Transkrypcja',
  deleteRecipe: 'Usuń przepis',
  saved: (date, cost) => `Zapisano ${date} · ${cost.toFixed(4).replace('.', ',')} $`,
  back: 'Wstecz',

  tableHead: { qty: 'Ilość', ingredient: 'Składnik', step: 'Krok' }
}

export const t = lang === 'pl' ? pl : en
