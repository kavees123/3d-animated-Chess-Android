#!/bin/bash
set -euo pipefail
: "${ANDROID_JAR:?Set ANDROID_JAR to the android.jar from Android platform 35 or later}"
: "${BUILD_TOOLS:?Set BUILD_TOOLS to the SDK build-tools folder}"
BT="$BUILD_TOOLS"
OUT="${1:-build/Runeveil-Chess-2.2.0.apk}"
mkdir -p build/{classes,dex} work
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$ANDROID_JAR" -d build/classes android/src/com/runeveil/offlinechess/MainActivity.java
java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib "$ANDROID_JAR" --output build/dex build/classes/com/runeveil/offlinechess/*.class
"$BT/aapt2" compile --dir android/res -o build/res.zip
"$BT/aapt2" link -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A android/assets --min-sdk-version 26 --target-sdk-version 35 build/res.zip -o build/unsigned.apk -0 mp4 -0 m4a -0 webp
(cd build/dex && zip -q ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 build/unsigned.apk build/aligned.apk
if [ ! -e work/runeveil.p12 ]; then
  ( umask 077; openssl rand -hex 24 > work/sign.pass
  keytool -genkeypair -alias runeveil -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Runeveil Chess' -storetype PKCS12 -storepass:file work/sign.pass -keystore work/runeveil.p12 )
fi
"$BT/apksigner" sign --ks work/runeveil.p12 --ks-key-alias runeveil --ks-pass file:work/sign.pass --v4-signing-enabled false --out "$OUT" build/aligned.apk
"$BT/apksigner" verify --verbose "$OUT"
"$BT/zipalign" -c 4 "$OUT"
"$BT/aapt" dump badging "$OUT" | sed -n "1,20p"
"$BT/aapt" dump permissions "$OUT"
unzip -tq "$OUT"
