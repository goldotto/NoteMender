#!/bin/sh
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$(realpath -- "$0")")" && pwd -P)
exec "$root/node/bin/node" "$root/program/scripts/open-studio.mjs" "$@"
