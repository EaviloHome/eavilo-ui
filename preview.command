#!/bin/zsh
# Open just the component catalog. Run from Finder or a terminal.
set -eu
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
address="http://127.0.0.1:4315/"
if /usr/bin/curl --noproxy '*' --fail --silent --max-time 2 "$address" | /usr/bin/grep -q 'Eavilo UI</title>'; then
  exec /usr/bin/open "$address"
fi
if [[ ! -x node_modules/.bin/vite ]]; then
  npm ci --no-audit --no-fund --ignore-scripts
fi
echo "Eavilo UI · $address"
echo '保留此窗口以运行组件站。停止预览请按 Ctrl+C。'
exec /usr/bin/env -i PATH="$PATH" HOME="$HOME" TMPDIR="${TMPDIR:-/tmp}" LANG="${LANG:-en_US.UTF-8}" node node_modules/vite/bin/vite.js --open
