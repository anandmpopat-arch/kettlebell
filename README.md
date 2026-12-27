# Kettlebell

A small kettlebell workout app for iPhone and iPad. It is a plain web page (HTML, CSS and JavaScript) with no framework, no build step, no login and no tracking.

- **Workouts:** 20, 25 or 30 minutes, built from 45 exercises that use kettlebells, bands and body weight. No chair, bench or step.
- **Guides:** every exercise has a moving drawing, set-up, steps, cues and common mistakes.
- **Progress:** weights and reps move up as you get stronger.
- **Quotes:** one before each workout. They can be switched off in **Settings**.
- **Offline:** after the first visit it works without the internet.
- **iPad:** uses the whole screen, upright or on its side, with large numbers to read from a distance.
- **Private:** everything you log stays on your own device. Nothing is sent anywhere.

## Use it

1. Open the web address in Safari on an iPhone or iPad.
2. Tap the Share button, then **Add to Home Screen**.
3. Open it from the Home Screen. That copy keeps its own history, separate from Safari and from your other devices.

Make a backup now and then in **Settings**, because deleting the app from the Home Screen can delete the history too. A backup is also the way to move your history from one device to another.

## Change it

There is nothing to install or build. The quotes are all in `js/quotes.js`. After changing any file, raise the version number in both `js/version.js` and `sw.js`, and list any new file in `sw.js`. The app then offers the update by itself. The layout for phones is in `css/app.css`, and what an iPad does differently is in `css/pad.css`.

This app gives general exercise information. It does not replace advice from a professional.
