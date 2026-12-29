# Calorie counter

A calorie and macro tracker that runs as a Claude artifact. Tell it what you ate, or show it a photo or a nutrition label, and Claude fills in the calories, protein, fat and carbs.

You need a Claude account. You don't need an API key: estimates use the Claude account you're signed in with and count toward its usage.

## Set up your own copy

Opening `index.html` directly, or hosting it somewhere like GitHub Pages, shows the page but can't save anything or make estimates. It has to be published as an artifact in your own Claude account.

Paste this into Claude. The Code tab of the Claude desktop app is where this app was built, so it's the safest place to do it.

```
Get index.html from https://github.com/Gomdeezy/calorie-counter and publish it as a new artifact called "Calorie counter". Don't change the code. Declare these capabilities: {"db":{},"user":{},"sample":{"images":true},"ui":{"claims":"all"}}
```

Then open the artifact and set a goal. If a red message says your log isn't available, ask Claude to check that those capabilities were declared.

To use it on your phone, open the artifact's link in your phone's browser, signed in to the same Claude account.

## Get updates

```
Get the latest index.html from https://github.com/Gomdeezy/calorie-counter and update my existing "Calorie counter" artifact with it. Keep the same artifact and its capabilities, and don't create a new one.
```

Update the existing artifact instead of making a new one. Your log belongs to that artifact, so a new one starts empty.

## What it does

- **Food:** text and photo estimates, nutrition label scanning, manual entry, saved meals, copy and paste to another date and time, and an hourly timeline
- **Goals:** lose, maintain or gain, by pace or by goal date, with balanced, high-carb, low-carb, keto or custom macros
- **Calorie burn:** starts from a formula, then learns from your food log and weigh-ins and suggests target changes
- **Tracking:** weight trend, calorie burn history, water, workouts, fasting days, logging streaks and optional period tracking
- **Planning:** a weekly calorie budget, a weekly review, and ideas for what to eat with what's left today

Weights are in pounds, water is in ounces and times use a 24-hour clock.

## Your data

Your log is saved with your own artifact, not in this repository. When you ask for an estimate, a review, meal ideas or goal advice, the details needed for it are sent to Claude.

## Health note

Calories, macros and burn are estimates, and this is not medical advice. The formulas are for adults. Talk to a doctor or dietitian before starting a diet if you are pregnant, have a medical condition, take medication, or have had an eating disorder.
