#!/usr/bin/env bash
# Generate an upload keystore for signing LexArtha release builds.
# Run once. Keep lexartha-upload.keystore + passwords SAFE — you need them forever.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT/play-store/signing"
KEYSTORE="$OUT_DIR/lexartha-upload.keystore"
PROPS="$OUT_DIR/keystore.properties.example"

mkdir -p "$OUT_DIR"

if [[ -f "$KEYSTORE" ]]; then
  echo "Keystore already exists at: $KEYSTORE"
  echo "Not overwriting. Delete it first if you truly need a new one."
  exit 1
fi

echo "Creating upload keystore for LexArtha (com.lexartha.dictionary)"
echo "You will be asked for passwords and certificate details."
echo

keytool -genkeypair \
  -v \
  -keystore "$KEYSTORE" \
  -alias lexartha \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storetype PKCS12

cat > "$PROPS" <<EOF
# Copy to keystore.properties (DO NOT commit real passwords) and fill in:
storeFile=lexartha-upload.keystore
storePassword=YOUR_STORE_PASSWORD
keyAlias=lexartha
keyPassword=YOUR_KEY_PASSWORD
EOF

echo
echo "Done."
echo "Keystore: $KEYSTORE"
echo "Fill passwords into: $PROPS → rename/copy as keystore.properties"
echo
echo "IMPORTANT: Back up the keystore file and passwords offline."
echo "If you lose them, you cannot update the same Play Store listing."
