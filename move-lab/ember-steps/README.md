# Ember Steps

Raise a fresh dragon each day by walking. An ember egg hatches at 1,000 steps, changes form every subsequent 1,000 and becomes a fire-breathing Ashwing at 10,000. Yesterday’s hatched dragon greets today’s egg. Your sanctuary keeps every dragon from a day you logged steps, from the first cracked egg to the biggest Ashwing.

## Daily rewards

- A new egg begins at local midnight. Each day has its own total and appearance.
- A 1,000-step hatch counts toward a separate hatch streak.
- Reach 10,000 steps on 30 consecutive days to unlock the Ashwing Festival, where all 30 dragons gather on one screen. The **Preview party** button shows a sample without affecting progress.
- Missing a day does not remove any dragon or previously earned festival. Pick any archived day to revisit its dragon.

## Play or install

The browser demo works with manual step entry. On a compatible phone browser over HTTPS, tap **Start motion counting** to estimate steps while the page is visible. The phone must stay with you and the page must stay visible. A watch or a phone’s built-in step counter remains the better source if you want to count with the screen locked.

To install it on a phone, host this folder over HTTPS and open the page in a supported browser. Use **Install** or **Add to Home Screen** from the browser menu. The web app caches its files for offline play and manual logging. Sensor permission and behaviour depend on the device and browser.

## Android app

[Download the signed APK](https://cianos88.github.io/MyCV/ember-steps/Ember-Steps.apk) on Android 11 or later. Open the download and follow Android’s install prompts. This is a direct APK distribution. Open Ember Steps and grant Physical activity permission to start a walk. Android’s step detector records steps during a running foreground service, including when you lock the screen. Stop from the app or the notification if notifications are enabled. Recording stops when Android or the user stops the service. No network permissions, accounts, or location access are used. Manual entry remains available.

The source is in [android](android/). Build with Android platform 35, build-tools 35, JDK 17 and a signing keystore with an `ember` key. Set the environment values in the build script and run `bash android/build.sh ./dist` on macOS. The signing key and password stay outside the repository.

## iPhone app

Open the [mobile version](https://cianos88.github.io/MyCV/ember-steps/) in Safari. From Share, choose Add to Home Screen and enable Open as Web App if offered. The Home Screen web app supports the daily sanctuary, festival, offline play after caching and manual step entry. Browser motion tracking only works while the page is visible and sensor access is available.

## Mac app

The native shell loads the game offline and saves its own archive locally. Enter counts from your phone or watch. From this folder, run `bash mac/build.sh ./dist` on macOS with the Command Line Tools installed. The script creates an app bundle and a ZIP for the Mac architecture used to build it. Local builds are ad hoc signed, without Apple notarization.

## Data

Browser progress stays in local storage on the current origin. The Mac app uses local app preferences. The two versions do not sync. When the old cumulative version is upgraded in the same browser and origin, its previous total counts toward the first day in the new archive. Historical dates cannot be recovered from the old version.

The artwork is original Canvas illustration. Fire and festival animation respect the device’s reduced-motion preference.
