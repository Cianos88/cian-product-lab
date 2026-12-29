# No Gluten No Cry

A pink seven-day meal planner with Pip, a strawberry-loving squirrel. Set the number of people, choose a food preference and cooking pace, and get 21 meals with recipe details and one combined shopping checklist.

## Try it

- [Browser demo](https://cianos88.github.io/MyCV/no-gluten-no-cry/)
- [Signed Android APK](https://cianos88.github.io/MyCV/no-gluten-no-cry/No-Gluten-No-Cry.apk) for Android 11 or later

The Android app includes the full recipe library and works offline. The browser version can run locally from this folder with `python3 -m http.server 8791 --bind 127.0.0.1`. Plans and shopping ticks stay on the device. Opening a new plan starts a new checklist.

## Recipe and shopping logic

The fixed, oat-free library uses plain ingredients and flags processed products such as gluten-free bread, pasta and tamari for label review. Every recipe has a per-person ingredient list, a method and an estimated cooking time. The grocery list aggregates recipe quantities by ingredient and aisle. Canned ingredient weights are drained weights. “Skip dairy” filters recipes with dairy ingredients. This app does not certify packaged products or eliminate cross-contact risks in a kitchen.

See [HSE coeliac guidance](https://www2.hse.ie/conditions/coeliac-disease/treatment/) and [Coeliac Society of Ireland ingredient guidance](https://coeliac.ie/treatment-after-diagnosis/ingredients/). Check labels and prepare food using coeliac precautions.

## Optional AI planning

Provide `OPENAI_API_KEY` in the **server** environment and run `python3 server.py`. Open http://127.0.0.1:8790 and choose **Plan with AI**. Requests use the OpenAI Responses API. `OPENAI_MODEL` defaults to `gpt-5-mini`.

To connect the APK to that planner, put the loopback Python server behind your HTTPS reverse proxy and set `NGNC_TOKEN` to a strong random token. In **AI connection**, enter the HTTPS URL ending in `/plan` and your server token. The phone sends food preferences to your server. The server sends only its eligible recipe IDs, names and times to the model. Both the server and client validate all returned IDs against the allowed options. The model cannot write ingredient lists or add recipes. The OpenAI key stays on the server, and requests are billable to its owner. No live AI service is bundled with the download.

The app origin is allowed by default. To connect a separate web-hosted demo, add its origin to the server’s comma-separated `NGNC_ORIGINS` setting. Keep tokens out of git. Add rate limits at your HTTPS proxy before offering access beyond your own devices.

## Build the Android APK

Use JDK 17, Android platform 35, Android build-tools 35 and a signing keystore with an `ngnc` key. Set the four environment variables at the top of [android/build.sh](android/build.sh). From this folder run `bash android/build.sh ./dist` on macOS. The Android shell uses local WebView assets and only needs internet for optional AI calls and external references.
