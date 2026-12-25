#!/usr/bin/env bash
set -euo pipefail
SOURCE="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${1:-$SOURCE}"
mkdir -p "$TARGET/.claude/commands" "$TARGET/.cursor/commands" "$TARGET/.zcode/commands" "$TARGET/.agents/commands"
cp -R "$SOURCE/factory/commands/." "$TARGET/.claude/commands/"
cp -R "$SOURCE/factory/commands/." "$TARGET/.cursor/commands/"
cp -R "$SOURCE/factory/commands/." "$TARGET/.zcode/commands/"
cp -R "$SOURCE/factory/commands/." "$TARGET/.agents/commands/"
mkdir -p "$TARGET/.agents/skills" "$TARGET/.claude/skills" "$TARGET/.kimi-code/skills" "$TARGET/.zcode/skills"
cp -R "$SOURCE/factory/skills/." "$TARGET/.agents/skills/"
cp -R "$SOURCE/factory/skills/." "$TARGET/.claude/skills/"
cp -R "$SOURCE/factory/skills/." "$TARGET/.kimi-code/skills/"
cp -R "$SOURCE/factory/skills/." "$TARGET/.zcode/skills/"
mkdir -p "$TARGET/.claude/agents" "$TARGET/.cursor/agents" "$TARGET/.zcode/agents"
cp -R "$SOURCE/factory/agents/." "$TARGET/.claude/agents/"
cp -R "$SOURCE/factory/agents/." "$TARGET/.cursor/agents/"
cp -R "$SOURCE/factory/agents/." "$TARGET/.zcode/agents/"
for file in "$SOURCE"/factory/commands/*.md; do
  name="$(basename "$file" .md)"
  mkdir -p "$TARGET/.kimi-code/skills/$name"
  cp "$file" "$TARGET/.kimi-code/skills/$name/SKILL.md"
done
if [ "$TARGET" != "$SOURCE" ]; then
  mkdir -p "$TARGET/factory" "$TARGET/openspec"
  cp -R "$SOURCE/factory/." "$TARGET/factory/"
  [ -f "$TARGET/CLAUDE.md" ] || cp "$SOURCE/CLAUDE.md" "$TARGET/CLAUDE.md"
  [ -f "$TARGET/AGENTS.md" ] || cp "$SOURCE/AGENTS.md" "$TARGET/AGENTS.md"
  [ -f "$TARGET/openspec/current-track.yaml" ] || cp "$SOURCE/openspec/current-track.yaml" "$TARGET/openspec/current-track.yaml"
  [ -f "$TARGET/openspec/tracks.yaml" ] || cp "$SOURCE/openspec/tracks.yaml" "$TARGET/openspec/tracks.yaml"
fi
echo "installed into $TARGET"
