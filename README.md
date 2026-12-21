# Recipe Grabber

<p align="center"><img src="docs/demo.gif" width="360" alt="Sharing a YouTube Short to Recipe Grabber: the app reads the video, writes the recipe and draws the recipe table"></p>

Share an Instagram reel or a YouTube video or Short to this iPhone or Android app and it writes the recipe for you: ingredients, steps,
tips, the tools and products used, and a [Cooking for Engineers](http://www.cookingforengineers.com/)
style table, saved on your phone with the video's cover.

> **Status: personal prototype.** It installs on your own iPhone (from Xcode) or Android phone
> (from Android Studio's tools) over a cable. It is **not ready for the App Store, TestFlight or
> Google Play**. See
> [Why it can't be released](#why-it-cant-be-released-yet).

## What it does

1. In Instagram or YouTube, tap **Share → Recipe Grabber** on a video (or paste its link in the app).
   On iPhone that's a share extension; on Android the app is a regular share target.
   The app tells the platform from the link: `instagram.com/reel|p|tv/…`, or `youtube.com/watch`,
   `/shorts/`, `/live/` and `youtu.be/…`. Tracking parameters (`igsh=`, `si=`) are dropped.
2. The app reads the caption (on YouTube: title and description), hashtags and spoken transcript
   through [treg](https://treg.to).
3. DeepSeek, through [OpenRouter](https://openrouter.ai), turns that into a structured recipe:
   title, summary, servings, time, ingredients, products and tools, steps, tips and tags.
4. A second model call formats it as a Cooking-for-Engineers table: ingredients on the left,
   grouped under the step that uses them.
5. The app downloads the cover (the video's own thumbnail: the vertical frame for Shorts, the
   largest landscape one for videos, the reel's thumbnail on Instagram), draws the table as a PNG and stores it all on the phone.

Every call goes **straight from the phone** to treg and OpenRouter. There is no server of our own,
no account and no sync. If a video has no real recipe in it ("recipe in bio"), the app says so and
keeps the caption and transcript.

Each video costs well under a cent: about $0.0035 for treg's two calls on Instagram (post details +
transcript), $0.0015–0.003 on YouTube, plus a fraction of a cent for the two DeepSeek calls. The cost is shown at the bottom of every recipe.

## Requirements

- **Node.js 20+**
- For iPhone: a Mac with **Xcode** (and its iOS platform), an **iPhone** and a USB cable (or the
  iOS Simulator), and an **Apple ID**. A free one is enough to install on your own phone (see the
  7-day limit below).
- For Android: the **Android SDK** (easiest through Android Studio) and **JDK 17**, plus an
  **Android phone** with USB debugging on (or an Android emulator). Works on macOS, Windows and Linux.
- A **treg** account and an **OpenRouter** key with some credit. Without them you can still try
  everything in mock mode.

## Set up

```sh
git clone <this repo> recipe-grabber
cd recipe-grabber
npm install
cp .env.example .env    # then fill in the keys
```

For the treg token, don't use your personal login token: it can do everything your account can.
Mint a scoped agent token instead:

```sh
treg org agent-new recipe-grabber --role viewer --cap 100 --local-run off --all-tools
```

Run that command again to rotate the token; the old one stops working right away.

## Run it in the Simulator or emulator

```sh
npx expo run:ios       # iOS Simulator
npx expo run:android   # Android emulator (start one in Android Studio first)
```

The first build takes several minutes and needs ~6 GB of free disk. Flip **Mock data** on the home
screen and tap **Grab** with an empty field to run the whole flow with canned data: no network, no
cost.

To test what a share hands to the app without opening Instagram or YouTube:

```sh
# iOS: the deep link the share extension opens
xcrun simctl openurl booted "recipegrabber://share?text=https%3A%2F%2Fwww.instagram.com%2Freel%2F<id>%2F"

# Android: the same share intent the YouTube app sends
adb shell am start -a android.intent.action.SEND -t text/plain \
  --es android.intent.extra.TEXT "https://youtube.com/shorts/<id>" com.recipegrabber.app
```

## Install on your iPhone with a cable

The app isn't distributed anywhere: you build it from source onto your own phone.

1. **Pick unique bundle IDs.** `com.recipegrabber.app` is taken by whoever registers it first. In
   `app.json`, set `expo.ios.bundleIdentifier` to something of your own, e.g. `com.yourname.recipegrabber`.
   The share extension uses the same ID plus `.share`.
2. **Add your team.** In `app.json`, set `expo.ios.appleTeamId` to your Apple Developer Team ID (on a
   free account, Xcode shows it under Settings → Accounts after you sign in).
3. **Prepare the phone.** Connect it with the cable, unlock it, tap **Trust This Computer**, then turn
   on **Settings → Privacy & Security → Developer Mode** and restart when asked.
4. **Build and install:**

   ```sh
   npx expo run:ios --device --configuration Release
   ```

   Pick your iPhone from the list. Use `Release` so the JavaScript is bundled into the app and it
   works away from your Mac. A plain `npx expo run:ios --device` makes a dev build that needs the
   Metro server on your Mac to be running.
5. **Trust the developer** the first time: **Settings → General → VPN & Device Management →** your
   Apple ID → **Trust**.
6. **Turn on the share target:** in Instagram, tap **Share** on a reel, scroll the app row to
   **More**, and enable **Recipe Grabber** (drag it up front if you like). In YouTube, tap
   **Share → More** and pick it from the iOS share sheet.

If signing fails, open `ios/RecipeGrabber.xcworkspace` in Xcode. Under **Signing & Capabilities**,
choose your team for **both** targets, `RecipeGrabber` and `RecipeGrabberShare`, then build again.

> **Free Apple ID:** the app stops opening after **7 days** and has to be reinstalled with the same
> command. A paid Apple Developer account ($99/year) extends that to a year.

## Install on your Android phone with a cable

1. **Turn on USB debugging:** Settings → About phone → tap **Build number** seven times, then
   Settings → System → Developer options → **USB debugging**.
2. **Connect the phone**, unlock it and allow the computer when asked. `adb devices` should list it.
3. **Build and install:**

   ```sh
   npx expo run:android --device --variant release
   ```

   The release variant bundles the JavaScript, so the app works away from your computer. It is
   signed with the debug key, which is fine for your own phone (and is why it can't go to Google
   Play as is).
4. **Share a video:** in YouTube or Instagram, tap **Share** and pick **Recipe Grabber** from the
   list (on YouTube it may be under **More**).

Unlike a free Apple ID, nothing expires: the app stays installed until you remove it.

## Project layout

```
src/app/            screens (Expo Router)
  index.tsx           saved recipes, paste a link, mock switch
  share.tsx           where shares land: progress, table image capture
  recipe/[id].tsx     one recipe
  +native-intent.tsx  turns an Android share into the /share route
src/lib/
  treg.ts             link detection; Instagram and YouTube caption, transcript, cover via treg
  openrouter.ts       chat completions
  recipe.ts           extraction prompt, Cooking-for-Engineers prompt, table parser
  pipeline.ts         link → stored recipe
  storage.ts          Documents/recipes/<id>/{recipe.json,cover.jpg,table.png}
  mock.ts             canned answers in the providers' real shapes
  i18n.ts             English and Polish strings (follows the phone's language)
src/ui/             theme, icons (SF Symbols on iOS, Material Symbols on Android), the table
plugins/share-extension/   config plugin + Swift for the iOS Share Extension
plugins/android-colors/    the theme's light and dark colors as Android resources
```

`ios/` and `android/` are generated by `npx expo prebuild` and are not committed. Change native
behaviour in `app.json` or in `plugins/`, never in `ios/` or `android/` by hand.

Checks: `npx tsc --noEmit`.

## Why it can't be released yet

This is built for one person's phone. Before it could go to the App Store, TestFlight, Google Play or any other
store, at least the following has to change:

- **API keys are inside the app.** The treg token and the OpenRouter key are compiled into the
  bundle, and anyone with the app file can pull them out and spend your credit. A public app
  needs a small backend that holds the keys and checks who is calling, rate limits, per-user
  quotas or accounts, and probably payments.
- **Platform terms.** Captions and transcripts come from third-party scrapers via treg. Shipping a
  product built on that needs a legal review of Instagram's and YouTube's terms and the creators'
  rights to their recipes.
- **App Review risks.** The share extension opens the app through the responder chain (the
  standard workaround, since extensions can't call `openURL` directly). Apple sometimes rejects
  that, so it would need an App Group hand-off instead. Expect questions about the scraping too.
- **Store requirements are missing:** a real icon and splash screen (they are Expo's defaults), a
  privacy policy, App Privacy answers, a privacy manifest covering the network calls, screenshots
  and a listing, plus a distribution certificate and provisioning profiles for both targets. On
  Google Play: an upload key instead of the debug key, the Data safety form and a store listing.
- **Product gaps:** no tests, no crash reporting, no backup or sync (deleting the app deletes the
  recipes), no editing, English and Polish only, no offline queue, and the
  cost/model settings live in `.env` instead of the app.

## Credits

- The share extension and the Instagram/YouTube pipeline are adapted from the OpenCollab mobile app and
  its recipe-enricher bot.
- The table format follows [Cooking for Engineers](http://www.cookingforengineers.com/).
