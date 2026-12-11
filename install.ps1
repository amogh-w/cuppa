<#
.SYNOPSIS
  Installs the cuppa plugin from GitHub, or updates it if it is already installed. Also installs the outside
  plugins listed in cuppa's marketplace (Impeccable, Emil, Jakub's interfaces, Matt Pocock's skills, Humanizer); their code
  comes from their own repositories.

.DESCRIPTION
  Supports Claude Code for now. Run it again any time to update.

  From a clone:   .\install.ps1
  From GitHub:    irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1 | iex

  To pass options when piping, use a script block:
    & ([scriptblock]::Create((irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1))) -Reset

.PARAMETER Repo
  GitHub repository that holds the plugin (owner/name). Default: amogh-w/cuppa.

.PARAMETER Scope
  Where to install: user (default), project or local.

.PARAMETER Reset
  If a marketplace named "cuppa" exists but does not come from -Repo (for example a local folder),
  remove it and add the GitHub one. Without this switch the script only warns.

.PARAMETER Agent
  Which assistant to install for. Only "claude" exists today.

.PARAMETER NoExtras
  Install cuppa only, not the outside plugins.
#>
[CmdletBinding()]
param(
  [string]$Repo = "amogh-w/cuppa",
  [ValidateSet("user", "project", "local")][string]$Scope = "user",
  [switch]$Reset,
  [ValidateSet("claude")][string]$Agent = "claude",
  [switch]$NoExtras
)

$ErrorActionPreference = "Stop"
$Name = "cuppa"                # plugin and marketplace name
$Extras = @("impeccable", "emil", "interfaces", "mattpocock-skills", "humanizer")   # outside plugins listed in the cuppa marketplace

function Say($msg)  { Write-Host "==> $msg" -ForegroundColor Cyan }
function Fail($msg) { Write-Host "error: $msg" -ForegroundColor Red; exit 1 }

# Run the CLI, show its output, stop on a non-zero exit code.
function Run-Claude {
  param([Parameter(ValueFromRemainingArguments)][string[]]$CliArgs)
  & claude @CliArgs
  if ($LASTEXITCODE -ne 0) { Fail "claude $($CliArgs -join ' ') failed (exit $LASTEXITCODE)" }
}

# Run the CLI and return its text (no failure on non-zero: used for lookups).
function Query-Claude {
  param([Parameter(ValueFromRemainingArguments)][string[]]$CliArgs)
  (& claude @CliArgs 2>&1 | Out-String)
}

# ---- Claude Code ----------------------------------------------------------------------------------------------------
function Install-Claude {
  if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
    Fail "the 'claude' command was not found. Install Claude Code first: https://claude.com/claude-code"
  }
  Say "Claude Code: $(& claude --version)"

  # 1. The marketplace: add it from GitHub, or refresh it.
  $list = Query-Claude plugin marketplace list
  $block = [regex]::Match($list, "(?ms)^\s*\S+\s+$([regex]::Escape($Name))\s*\r?\n\s*Source:\s*([^\r\n]+)")
  if ($block.Success) {
    $source = $block.Groups[1].Value.Trim()
    if ($source -match [regex]::Escape($Repo)) {
      Say "Refreshing the '$Name' marketplace ($source)"
      Run-Claude plugin marketplace update $Name
    }
    elseif ($Reset) {
      Say "The '$Name' marketplace comes from '$source', not GitHub ($Repo). Replacing it."
      Run-Claude plugin marketplace remove $Name
      Run-Claude plugin marketplace add $Repo --scope $Scope
    }
    else {
      Write-Host "warning: the '$Name' marketplace comes from '$source', not GitHub ($Repo)." -ForegroundColor Yellow
      Write-Host "         Updating that source instead. Run with -Reset to switch to GitHub." -ForegroundColor Yellow
      Run-Claude plugin marketplace update $Name
    }
  }
  else {
    Say "Adding the '$Name' marketplace from GitHub ($Repo)"
    Run-Claude plugin marketplace add $Repo --scope $Scope
  }

  # 2. The plugins: install each, or update it if it is already there. One installed from another marketplace is
  #    left alone so its skills do not load twice.
  $installed = Query-Claude plugin list
  $plugins = @($Name) + $(if ($NoExtras) { @() } else { $Extras })
  foreach ($p in $plugins) {
    $id = "$p@$Name"
    if ($installed -match [regex]::Escape($id)) {
      Say "Updating $id"
      Run-Claude plugin update $id
    }
    elseif ($installed -match "\s$([regex]::Escape($p))@") {
      Write-Host "warning: $p is already installed from another marketplace; skipping it." -ForegroundColor Yellow
    }
    else {
      Say "Installing $id"
      Run-Claude plugin install $id --scope $Scope
    }
  }

  Say "Done. Restart Claude Code to load the new version."
  Write-Host (Query-Claude plugin list | Select-String -Context 0, 3 -Pattern ([regex]::Escape("@$Name")) | Out-String).Trim()
}

switch ($Agent) {
  "claude" { Install-Claude }
}
