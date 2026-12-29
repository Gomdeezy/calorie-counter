# Calorie counter

A calorie and macro tracker that comes in two versions:

| | Website | Claude artifact |
|---|---|---|
| **Needs** | Any phone or computer browser | A paid Claude plan |
| **Adding food** | Food search, barcode scanning, or typing numbers. With an [access code](#ai-features-on-the-website), also descriptions and photos | Describe it, or photograph the meal or nutrition label |
| **Meal ideas, written weekly review, goal chat** | With an access code | Yes |
| **Where your log is kept** | Only on your device | In your Claude account |

Both have goals, saved meals, graphs and everything else listed under [What it does](#what-it-does).

## Use the website

Open **https://gomdeezy.github.io/calorie-counter/** on your phone and add it to your home screen:

- **iPhone or iPad:** open it in Safari, tap Share, then **Add to Home Screen**. Do this before you start logging, then always open it from the home screen. The home screen app and Safari keep separate logs.
- **Android:** open it in Chrome, tap the menu, then **Add to Home screen** or **Install app**.

There is no account. Clearing your browser's data or losing the device erases your log, so use **Save a backup** at the bottom of the Goal tab now and then. Updates arrive by themselves.

### AI features on the website

The website's AI features need an access code from the person who runs its server, because they pay for each request. Enter the code under **AI estimates** at the bottom of the Goal tab. Everything else works without one.

To run your own copy with AI:

1. Fork this repository and turn on GitHub Pages.
2. In `server/wrangler.jsonc`, set `ALLOWED_ORIGIN` to your site's address, such as `https://yourname.github.io`.
3. In the `server` folder, run `npx wrangler@4 login`, then `npx wrangler@4 deploy`. This needs a Cloudflare account; the free plan is enough.
4. Run `npx wrangler@4 secret put ANTHROPIC_API_KEY` and paste a [Claude API key](https://platform.claude.com/docs/en/get-api-key). Set a [spend limit](https://platform.claude.com/spending/spend-limits) too.
5. Run `npx wrangler@4 secret put ACCESS_CODES` and enter one or more random codes of at least 12 letters and numbers, separated by commas.
6. Set `AI_URL` in `index.html` to the address Wrangler printed.

Each code gets 30 requests a day, which you can change with `DAILY_LIMIT`. The server keeps only that count, not what people send.

## Use it in Claude

### What you need

- **A paid Claude plan** (Pro, Max, Ultra, Team or Enterprise). Free accounts [can't store data in an artifact](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them), so your log wouldn't save.
- **No API key.** Estimates use the Claude account you're signed in with and count toward its usage.
- **Claude Code is optional.** See the two ways to set it up below.

### Set up your own copy

The Claude version has to be published as an artifact in your own Claude account.

Paste the message below into one of these:

- **The Code tab of the Claude desktop app.** This app was built there, so it's the safest choice.
- **A regular Claude chat, on the web or in the desktop app.** This route hasn't been tested yet. First turn on **Cloud code execution and file creation** (some accounts call it **Create and edit files**) in **Settings > Capabilities**. If Claude can't open the GitHub link, download `index.html` from this page and attach it to your message.

```
Get index.html from https://github.com/Gomdeezy/calorie-counter and publish it as a new artifact called "Calorie counter". Don't change the code. Declare these capabilities: {"db":{},"user":{},"sample":{"images":true},"ui":{"claims":"all"}}
```

Then open the artifact and set a goal. If a red message says your log isn't available, ask Claude to check that those capabilities were declared.

To use it on your phone, open the artifact's link in your phone's browser, signed in to the same Claude account. Use the browser rather than the Claude app, because Claude's help center lists artifact storage only for the web and desktop.

### Get updates

```
Get the latest index.html from https://github.com/Gomdeezy/calorie-counter and update my existing "Calorie counter" artifact with it. Keep the same artifact and its capabilities, and don't create a new one.
```

Update the existing artifact instead of making a new one. Your log belongs to that artifact, so a new one starts empty.

## What it does

- **Food:** manual entry, saved meals, copy and paste to another date and time, and an hourly timeline
- **Goals:** lose, maintain or gain, by pace or by goal date, with balanced, high-carb, low-carb, keto or custom macros
- **Calorie burn:** starts from a formula, then learns from your food log and weigh-ins and suggests target changes
- **Tracking:** weight trend, calorie burn history, water, workouts, fasting days, logging streaks and optional period tracking
- **Planning:** a weekly calorie budget and a weekly summary with charts

Weights are in pounds, water is in ounces and times use a 24-hour clock.

## Your data

Nobody else's copy can see your log, and none of it is stored in this repository.

- **Website:** your log stays on your device. Food searches and barcode numbers are sent to [Open Food Facts](https://world.openfoodfacts.org), a public database that anyone can edit, used under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Check its numbers against the package. Fonts load from Google and the barcode reader from jsDelivr.
- **Website with an access code:** your log still stays on your device. When you ask for an estimate, a review, meal ideas or goal advice, the details needed for it go through the code owner's server to Claude. That server doesn't store them.
- **Claude:** your log is saved with your artifact. When you ask for an estimate, a review, meal ideas or goal advice, the details needed for it are sent to Claude.

## Health note

Calories, macros and burn are estimates, and this is not medical advice. The formulas are for adults. Talk to a doctor or dietitian before starting a diet if you are pregnant, have a medical condition, take medication, or have had an eating disorder.
