# Local quality gate, same steps as CI: .\scripts\check.ps1
$ErrorActionPreference = 'Stop'
$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"
Set-Location (Split-Path $PSScriptRoot)

function Step($name, [scriptblock]$run) {
    Write-Host "==> $name" -ForegroundColor Cyan
    & $run
    if ($LASTEXITCODE -ne 0) { Write-Host "FAILED: $name" -ForegroundColor Red; exit 1 }
}

Step 'cargo fmt --check' { cargo fmt --check }
Step 'cargo clippy'      { cargo clippy --all-targets -- -D warnings }
Step 'cargo test'        { cargo test }
if (Test-Path tests/*.test.mjs) {
    Step 'node --test (page vs server)' { node --test "tests/*.test.mjs" }
}
Write-Host 'All checks passed.' -ForegroundColor Green
