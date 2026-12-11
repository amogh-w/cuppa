#!/bin/sh
# Installs the cuppa plugin from GitHub, or updates it if it is already installed. macOS, Linux and WSL.
# Also installs the outside plugins listed in cuppa's marketplace (Impeccable, Emil, Jakub's interfaces, Matt Pocock's
# skills, Humanizer); their code comes from their own repositories.
# Supports Claude Code for now. Run it again any time to update.
#
#   From a clone:  ./install.sh
#   From GitHub:   curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh
#   With options:  curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh -s -- --reset
#
# Options:
#   --repo <owner/name>   GitHub repository that holds the plugin (default: amogh-w/cuppa)
#   --scope <scope>       user (default), project or local
#   --reset               if a marketplace named "cuppa" exists but does not come from --repo (for example a local
#                         folder), remove it and add the GitHub one. Without this the script only warns.
#   --agent <name>        which assistant to install for. Only "claude" exists today.
#   --no-extras           install cuppa only, not the outside plugins
#   -h, --help            show this help
set -eu

REPO="amogh-w/cuppa"
SCOPE="user"
RESET=0
AGENT="claude"
EXTRAS="impeccable emil interfaces mattpocock-skills humanizer"   # outside plugins listed in the cuppa marketplace
NAME="cuppa"          # plugin and marketplace name

if [ -t 1 ]; then CYAN='\033[36m'; RED='\033[31m'; YELLOW='\033[33m'; OFF='\033[0m'; else CYAN=''; RED=''; YELLOW=''; OFF=''; fi
say()  { printf "${CYAN}==> %s${OFF}\n" "$*"; }
warn() { printf "${YELLOW}warning: %s${OFF}\n" "$*"; }
fail() { printf "${RED}error: %s${OFF}\n" "$*" >&2; exit 1; }

usage() { sed -n '2,18p' "$0" 2>/dev/null | sed 's/^# \{0,1\}//'; }

while [ $# -gt 0 ]; do
  case "$1" in
    --repo)  [ $# -ge 2 ] || fail "--repo needs a value";  REPO="$2";  shift 2 ;;
    --scope) [ $# -ge 2 ] || fail "--scope needs a value"; SCOPE="$2"; shift 2 ;;
    --agent) [ $# -ge 2 ] || fail "--agent needs a value"; AGENT="$2"; shift 2 ;;
    --reset) RESET=1; shift ;;
    --no-extras) EXTRAS=""; shift ;;
    -h|--help) usage; exit 0 ;;
    *) fail "unknown option: $1 (try --help)" ;;
  esac
done

case "$SCOPE" in user|project|local) ;; *) fail "--scope must be user, project or local" ;; esac

# Run the CLI, show its output, stop on failure.
run() { claude "$@" || fail "claude $* failed"; }

install_claude() {
  command -v claude >/dev/null 2>&1 || fail "the 'claude' command was not found. Install Claude Code first: https://claude.com/claude-code"
  say "Claude Code: $(claude --version)"

  # 1. The marketplace: add it from GitHub, or refresh it. The listing is "<mark> name" then "Source: ...".
  source=$(claude plugin marketplace list 2>&1 | awk -v n="$NAME" '
    { line = $0; sub(/\r$/, "", line); t = line; sub(/^[ \t]+/, "", t); sub(/[ \t]+$/, "", t) }
    found && t ~ /^Source:/ { sub(/^Source:[ \t]*/, "", t); print t; exit }
    { c = split(t, a, /[ \t]+/); if (c == 2 && a[2] == n) found = 1 }
  ') || true

  if [ -n "$source" ]; then
    case "$source" in
      *"$REPO"*)
        say "Refreshing the '$NAME' marketplace ($source)"
        run plugin marketplace update "$NAME" ;;
      *)
        if [ "$RESET" -eq 1 ]; then
          say "The '$NAME' marketplace comes from '$source', not GitHub ($REPO). Replacing it."
          run plugin marketplace remove "$NAME"
          run plugin marketplace add "$REPO" --scope "$SCOPE"
        else
          warn "the '$NAME' marketplace comes from '$source', not GitHub ($REPO)."
          warn "Updating that source instead. Run with --reset to switch to GitHub."
          run plugin marketplace update "$NAME"
        fi ;;
    esac
  else
    say "Adding the '$NAME' marketplace from GitHub ($REPO)"
    run plugin marketplace add "$REPO" --scope "$SCOPE"
  fi

  # 2. The plugins: install each, or update it if it is already there. One installed from another marketplace is
  #    left alone so its skills do not load twice.
  installed=$(claude plugin list 2>&1 || true)
  for p in "$NAME" $EXTRAS; do
    if printf '%s\n' "$installed" | grep -F "$p@$NAME" >/dev/null 2>&1; then
      say "Updating $p@$NAME"
      run plugin update "$p@$NAME"
    elif printf '%s\n' "$installed" | grep -E "[[:space:]]$p@" >/dev/null 2>&1; then
      warn "$p is already installed from another marketplace; skipping it."
    else
      say "Installing $p@$NAME"
      run plugin install "$p@$NAME" --scope "$SCOPE"
    fi
  done

  say "Done. Restart Claude Code to load the new version."
  claude plugin list 2>&1 | grep -F -A3 "@$NAME" || true
}

case "$AGENT" in
  claude) install_claude ;;
  *) fail "unsupported agent: $AGENT (only 'claude' for now)" ;;
esac
