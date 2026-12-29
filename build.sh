#!/bin/sh
# Joins the source files into index.html. No other tools needed.
set -e
cd "$(dirname "$0")"
cat src/00_head.html src/10_story.js src/20_world.js src/30_level.js src/40_game.js src/50_break.js src/60_skills.js src/70_flow.js src/90_boot.js \
  | sed -e '/<meta name="claude:search"/d' -e '/<!--SITE-->/{r src/site_meta.html
d
}' > index.html
echo "Built index.html"
