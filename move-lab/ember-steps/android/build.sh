#!/bin/bash
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
GAME="$(dirname "$HERE")"
: "${ANDROID_PLATFORM_JAR:?Set ANDROID_PLATFORM_JAR to an Android 35 android.jar}"
: "${ANDROID_BUILD_TOOLS:?Set ANDROID_BUILD_TOOLS to the Android build-tools directory}"
: "${EMBER_KEYSTORE:?Set EMBER_KEYSTORE to the app signing keystore}"
: "${EMBER_KEYSTORE_PASSWORD:?Set EMBER_KEYSTORE_PASSWORD for this terminal session}"
out="$(mkdir -p "${1:-./dist}" && cd "${1:-./dist}" && pwd)"
stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT

mkdir -p "$stage/classes" "$stage/dex" "$stage/assets"
cp "$GAME"/{index.html,style.css,dragon.js,sanctuary.js,steps.js,icon-192.png,icon-512.png,manifest.webmanifest} "$stage/assets/"
sed -i '' 's|<nav><a href="../index.html">← Little Moves Lab</a></nav>|<nav>Little Moves Lab</nav>|' "$stage/assets/index.html"

javac --release 11 -cp "$ANDROID_PLATFORM_JAR" -d "$stage/classes" "$HERE"/src/*.java
"$ANDROID_BUILD_TOOLS/d8" --release --min-api 30 --lib "$ANDROID_PLATFORM_JAR" --output "$stage/dex" "$stage/classes"/com/cianos88/embersteps/*.class
"$ANDROID_BUILD_TOOLS/aapt2" compile --dir "$HERE/res" -o "$stage/resources.zip"
"$ANDROID_BUILD_TOOLS/aapt2" link -I "$ANDROID_PLATFORM_JAR" --manifest "$HERE/AndroidManifest.xml" \
    -A "$stage/assets" -R "$stage/resources.zip" -o "$stage/unsigned.apk"
(cd "$stage/dex" && zip -q -j "$stage/unsigned.apk" classes.dex)
"$ANDROID_BUILD_TOOLS/zipalign" -f -p 4 "$stage/unsigned.apk" "$stage/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" sign --ks "$EMBER_KEYSTORE" --ks-key-alias ember \
    --ks-pass env:EMBER_KEYSTORE_PASSWORD --out "$out/Ember-Steps.apk" "$stage/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" verify --verbose "$out/Ember-Steps.apk"
