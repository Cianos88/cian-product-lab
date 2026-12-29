#!/bin/bash
set -euo pipefail

source_dir="$(cd "$(dirname "$0")/.." && pwd)"
out_dir="$(mkdir -p "${1:-./dist}" && cd "${1:-./dist}" && pwd)"
app="$out_dir/Ember Steps.app"
contents="$app/Contents"
mkdir -p "$contents/MacOS" "$contents/Resources/Game"
cp "$source_dir"/{index.html,style.css,dragon.js,sanctuary.js,steps.js,icon-192.png,icon-512.png} "$contents/Resources/Game/"
# There is no parent browser launcher within the desktop bundle.
sed -i '' 's|<nav><a href="../index.html">← Little Moves Lab</a></nav>|<nav>Little Moves Lab</nav>|' "$contents/Resources/Game/index.html"
cat > "$contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>EmberSteps</string>
<key>CFBundleIdentifier</key><string>com.cianos88.embersteps</string>
<key>CFBundleName</key><string>Ember Steps</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>2.0</string>
<key>CFBundleVersion</key><string>2</string>
<key>LSMinimumSystemVersion</key><string>12.0</string>
<key>CFBundleIconFile</key><string>EmberSteps</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
iconset="$(mktemp -d)/EmberSteps.iconset"
mkdir -p "$iconset"
for size in 16 32 128 256; do
  sips -z "$size" "$size" "$source_dir/icon-512.png" --out "$iconset/icon_${size}x${size}.png" >/dev/null
  sips -z "$((size*2))" "$((size*2))" "$source_dir/icon-512.png" --out "$iconset/icon_${size}x${size}@2x.png" >/dev/null
done
cp "$source_dir/icon-512.png" "$iconset/icon_512x512.png"
iconutil -c icns "$iconset" -o "$contents/Resources/EmberSteps.icns"
swiftc -O "$source_dir/mac/EmberSteps.swift" -o "$contents/MacOS/EmberSteps"
codesign --force --sign - "$app"
ditto -c -k --keepParent "$app" "$out_dir/Ember-Steps-macOS-$(uname -m).zip"
