#!/bin/sh
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")/../Resources" && pwd -P)
if [ "$#" -gt 0 ]; then
    exec "$root/node/bin/node" "$root/program/scripts/open-studio.mjs" "$@"
fi
if message=$("$root/node/bin/node" "$root/program/scripts/open-studio.mjs" 2>&1); then
    exit 0
fi
printf '%s\n' "$message" >&2
/usr/bin/osascript - "$message" <<'APPLESCRIPT'
on run argv
    display alert "NoteMender" message (item 1 of argv)
end run
APPLESCRIPT
exit 1
