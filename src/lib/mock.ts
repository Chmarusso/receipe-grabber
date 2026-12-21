// Mock mode: canned answers in the real providers' shapes (recorded from treg
// on 2026-12-20: brightdata.instagram-posts and ScrapeCreators' transcript), so
// the whole flow runs in the simulator without network or spend.
import { YT_DETAIL, YT_EXTRACTED, YT_EXTRACTED_PL, YT_TABLE, YT_TABLE_PL, YT_TRANSCRIPT } from './mock-youtube'
import type { TregAnswer } from './treg'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const CAPTION = `CRISPY GARLIC PARMESAN SMASHED POTATOES 🥔🧄 the side dish everyone fights over!

You need:
1 kg baby potatoes
3 tbsp olive oil
40 g butter, melted
4 garlic cloves, grated
50 g parmesan, finely grated
1 tsp flaky salt
½ tsp black pepper
2 tbsp chopped parsley

Boil the potatoes in salted water for 15–18 min until fork tender. Drain and let them steam dry 5 min. Smash on a lined tray with the bottom of a glass. Mix oil, butter and garlic, brush generously. Season, top with parmesan. Bake at 220°C for 25–30 min until deep golden. Finish with parsley.

Tip: don't skip the steam-dry step, wet potatoes never crisp! Works in the air fryer too: 200°C for 15 min.

#smashedpotatoes #sidedish #potatorecipe #easyrecipes #garlicparmesan`

const TRANSCRIPT = `These are the crispiest smashed potatoes you'll ever make. Start with a kilo of baby potatoes into salted boiling water, about fifteen to eighteen minutes until a fork slides right in. Drain them and here's the secret: let them sit and steam dry for five minutes. Now smash them with the bottom of a glass, not too thin. Melt your butter, add olive oil and grate in four cloves of garlic. Brush that all over, salt, pepper, and lots of parmesan. Into a really hot oven, two twenty, for twenty five to thirty minutes. If you want them extra crispy, flip them halfway. Parsley on top and that's it. I use my Le Creuset sheet pan but any heavy tray works.`

const DETAIL = {
  output: {
    id: '3500000000000000001',
    shortcode: 'MOCKreel01',
    caption: CAPTION,
    likes: 48211,
    comments: 913,
    owner_username: 'mock.kitchen'
  },
  raw: [
    {
      url: 'https://www.instagram.com/reel/MOCKreel01/',
      user_posted: 'mock.kitchen',
      description: CAPTION,
      thumbnail: 'https://example.invalid/mock-cover.jpg',
      content_type: 'Reel',
      product_type: 'clips'
    }
  ],
  _treg: { served_by: 'brightdata.instagram-posts', outcome: 'hit', charged_micro: 1500 }
}

const TRANSCRIPT_ANSWER = {
  success: true,
  credits_charged: 1,
  transcripts: [{ id: '3500000000000000001', shortcode: 'MOCKreel01', text: TRANSCRIPT }]
}

export async function mockTreg(tool: string): Promise<TregAnswer | null> {
  await wait(1500)
  if (tool === 'treg.instagram.post.detail') return { result: DETAIL, costMicro: 0 }
  if (tool.includes('instagram-media-transcript')) return { result: TRANSCRIPT_ANSWER, costMicro: 0 }
  if (tool === 'treg.youtube.video.detail') return { result: YT_DETAIL, costMicro: 0 }
  if (tool === 'anyapi.youtube.video_transcript') return { result: YT_TRANSCRIPT, costMicro: 0 }
  return null
}

const EXTRACTED = {
  isRecipe: true,
  title: 'Crispy garlic parmesan smashed potatoes',
  summary: 'Boiled baby potatoes smashed flat, brushed with garlic butter and roasted with parmesan until shatteringly crisp.',
  servings: '4',
  totalTime: '55 min',
  ingredients: [
    { quantity: '1 kg', item: 'baby potatoes', note: '', group: 'Potatoes' },
    { quantity: '', item: 'salt', note: 'for the cooking water', group: 'Potatoes' },
    { quantity: '3 tbsp', item: 'olive oil', note: '', group: 'Garlic butter' },
    { quantity: '40 g', item: 'butter', note: 'melted', group: 'Garlic butter' },
    { quantity: '4', item: 'garlic cloves', note: 'grated', group: 'Garlic butter' },
    { quantity: '50 g', item: 'parmesan', note: 'finely grated', group: 'Topping' },
    { quantity: '1 tsp', item: 'flaky salt', note: '', group: 'Topping' },
    { quantity: '½ tsp', item: 'black pepper', note: '', group: 'Topping' },
    { quantity: '2 tbsp', item: 'parsley', note: 'chopped', group: 'Topping' }
  ],
  products: [
    { name: 'Sheet pan', kind: 'equipment', note: 'heavy tray, lined' },
    { name: 'Le Creuset', kind: 'brand', note: 'the creator’s sheet pan; any heavy tray works' },
    { name: 'Drinking glass', kind: 'equipment', note: 'to smash the potatoes' },
    { name: 'Air fryer', kind: 'equipment', note: 'optional, 200°C for 15 min' }
  ],
  instructions: [
    'Boil the potatoes in salted water for 15–18 min until fork tender.',
    'Drain and let them steam dry for 5 min.',
    'Smash each potato on a lined tray with the bottom of a glass.',
    'Mix olive oil, melted butter and garlic; brush generously over the potatoes.',
    'Season with salt and pepper and top with parmesan.',
    'Bake at 220°C for 25–30 min until deep golden, flipping halfway for extra crunch.',
    'Finish with chopped parsley.'
  ],
  tips: [
    'Don’t skip the steam-dry step: wet potatoes never crisp.',
    'Air fryer option: 200°C for 15 min.',
    'Smash them flat but not paper-thin so the centres stay fluffy.'
  ],
  tags: ['side dish', 'potatoes', 'vegetarian', 'oven', 'garlic']
}

const TABLE = `| Quantity | Ingredient     | Step / Action                                   |
|----------|----------------|-------------------------------------------------|
|          |                | **Potatoes**                                    |
| 1 kg     | baby potatoes  | boil in salted water 15–18 min, until tender    |
|          | salt           |                                                 |
|          |                | drain, steam dry 5 min                          |
|          |                | smash flat on lined tray with a glass           |
|          |                | **Garlic butter**                               |
| 3 tbsp   | olive oil      | mix, brush over potatoes                        |
| 40 g     | melted butter  |                                                 |
| 4        | garlic cloves  |                                                 |
|          |                | **Top & bake**                                  |
| 1 tsp    | flaky salt     | season                                          |
| ½ tsp    | black pepper   |                                                 |
| 50 g     | parmesan       | sprinkle over                                   |
|          |                | bake 220°C 25–30 min, flip halfway              |
| 2 tbsp   | parsley        | garnish                                         |`

// The prompt says which post it is about: YouTube's recorded Short, else the reel.
export async function mockModel(purpose: string, prompt: string) {
  await wait(1800)
  const youtube = /garlic butter sauce|boiled eggs|czosnkowo-maślanym/i.test(prompt)
  const polish = /\bPolish\b/.test(prompt)
  if (purpose === 'table') return { text: youtube ? (polish ? YT_TABLE_PL : YT_TABLE) : TABLE, costUsd: 0 }
  return { text: JSON.stringify(youtube ? (polish ? YT_EXTRACTED_PL : YT_EXTRACTED) : EXTRACTED), costUsd: 0 }
}

export const MOCK_YOUTUBE_URL = 'https://youtube.com/shorts/LKh_RvxtwV8?si=demo'

export const MOCK_SHARE_URL = 'https://www.instagram.com/reel/MOCKreel01/?igsh=abc123'
