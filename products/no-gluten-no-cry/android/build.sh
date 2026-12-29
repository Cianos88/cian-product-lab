#!/bin/bash
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
GAME="$(dirname "$HERE")"
: "${ANDROID_PLATFORM_JAR:?Set ANDROID_PLATFORM_JAR to an Android 35 android.jar}"
: "${ANDROID_BUILD_TOOLS:?Set ANDROID_BUILD_TOOLS to the Android build-tools directory}"
: "${NGNC_KEYSTORE:?Set NGNC_KEYSTORE to the app signing keystore}"
: "${NGNC_KEYSTORE_PASSWORD:?Set NGNC_KEYSTORE_PASSWORD for this terminal session}"
out="$(mkdir -p "${1:-./dist}" && cd "${1:-./dist}" && pwd)"
stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT

mkdir -p "$stage/classes" "$stage/dex" "$stage/assets"
cp "$GAME"/{index.html,style.css,app.js,catalog.json} "$stage/assets/"

javac --release 11 -cp "$ANDROID_PLATFORM_JAR" -d "$stage/classes" "$HERE"/src/*.java
"$ANDROID_BUILD_TOOLS/d8" --release --min-api 30 --lib "$ANDROID_PLATFORM_JAR" --output "$stage/dex" "$stage/classes"/com/cianos88/noglutennocry/*.class
"$ANDROID_BUILD_TOOLS/aapt2" compile --dir "$HERE/res" -o "$stage/resources.zip"
"$ANDROID_BUILD_TOOLS/aapt2" link -I "$ANDROID_PLATFORM_JAR" --manifest "$HERE/AndroidManifest.xml" \
    -A "$stage/assets" -R "$stage/resources.zip" -o "$stage/unsigned.apk"
(cd "$stage/dex" && zip -q -j "$stage/unsigned.apk" classes.dex)
"$ANDROID_BUILD_TOOLS/zipalign" -f -p 4 "$stage/unsigned.apk" "$stage/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" sign --ks "$NGNC_KEYSTORE" --ks-key-alias ngnc \
    --ks-pass env:NGNC_KEYSTORE_PASSWORD --out "$out/No-Gluten-No-Cry.apk" "$stage/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" verify --verbose "$out/No-Gluten-No-Cry.apk"
