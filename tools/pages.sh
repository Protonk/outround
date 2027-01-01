#!/bin/sh
# Build a separate static tree from the committed site alone. No working
# files, notes, browser histories or captures are copied to Pages.
set -eu
root=$(git rev-parse --show-toplevel)
cd "$root"
origin=$(git remote get-url origin)
revision=$(git rev-parse --short HEAD)
source=${REDSKY:-"$root/.work/source"}
if [ ! -d "$source" ]; then node tools/prepare.mjs; fi
source=$(cd "$source" && pwd)
mkdir -p .work
build=$(mktemp -d "$root/.work/pages.XXXXXX")
git archive HEAD site tools/prepare.mjs checks/pages.mjs | tar -xf - -C "$build"
cd "$build"
node tools/prepare.mjs "$source" --web
node checks/pages.mjs
cd site
touch .nojekyll
echo "Static tree in $PWD"
if [ "${1:-}" != --push ]; then exit 0; fi

# Use a fresh index, preserving the published history and omitting stale files.
git init -q -b gh-pages
git remote add origin "$origin"
set --
if [ -n "$(git ls-remote origin refs/heads/gh-pages)" ]; then
  git fetch -q --depth=1 origin gh-pages
  set -- -p FETCH_HEAD
fi
git add -f .
tree=$(git write-tree)
commit=$(git commit-tree "$tree" "$@" -m "Publish outround $revision")
git push origin "$commit:refs/heads/gh-pages"
