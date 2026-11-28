#!/usr/bin/env bash
# SessionStart hook: yalnızca bulut oturumunda çalışır, idempotent.
set -euo pipefail
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "$(dirname "$0")/.."
H=$(sha256sum package-lock.json | cut -d' ' -f1)
if [ ! -d node_modules ] || [ "$(cat node_modules/.lock-hash 2>/dev/null)" != "$H" ]; then
  npm ci --no-audit --no-fund >/dev/null 2>&1 && echo "$H" > node_modules/.lock-hash
fi
[ -d /opt/pw-browsers/chromium ] || npx remotion browser ensure >/dev/null 2>&1 || echo "UYARI: Remotion tarayıcısı hazırlanamadı"
python3 -c "import faster_whisper, rapidfuzz" 2>/dev/null || pip install -q faster-whisper rapidfuzz numpy scipy >/dev/null 2>&1 || echo "UYARI: python paketleri kurulamadı"
command -v sox >/dev/null || (apt-get install -y -qq sox >/dev/null 2>&1 || echo "UYARI: sox kurulamadı")
# public/ symlinkleri (Remotion staticFile için)
mkdir -p assets/{fonts,sfx,music} audio/normalized public
for p in fonts:assets/fonts sfx:assets/sfx music:assets/music audio:audio/normalized; do ln -sfn "../${p#*:}" "public/${p%%:*}"; done
echo "install_pkgs: tamam"
