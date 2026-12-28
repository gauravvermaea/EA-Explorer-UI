# The clickable demo pushed to GitHub (D1329): EA Explorer's own screens on sample data, built from the EA Explorer
# repository (services/web/demo/build.mjs). The hand-made pages of earlier (css\, js\, tests\, push-prototype.ps1) are taken
# away first, only when you type DELETE: they are replaced by the product's own screens.
Set-Location "C:\Users\gaura\Github\EA-Explorer-UI"
$ErrorActionPreference = "Stop"
$old = @("css\app.css", "js\app.js", "js\data.js", "js\demos.js", "tests\prototype.test.mjs", "push-prototype.ps1") | Where-Object { Test-Path $_ }
if ($old) {
    Write-Host "The earlier hand-made pages, no longer used:" -ForegroundColor Yellow
    $old | ForEach-Object { Write-Host "  $_" }
    $answer = Read-Host "Type DELETE to take them away (anything else keeps them)"
    if ($answer -ceq "DELETE") {
        foreach ($f in $old) {
            git ls-files --error-unmatch -- $f 2>$null | Out-Null
            if ($LASTEXITCODE -eq 0) { git rm -q -- $f } else { Remove-Item -LiteralPath $f }
        }
        foreach ($d in @("css", "js", "tests")) { if ((Test-Path $d) -and -not (Get-ChildItem $d -Force)) { Remove-Item $d } }
        Write-Host "  taken away" -ForegroundColor Green
    } else { Write-Host "  kept" }
}
$files = @("index.html", "app.js", "app.css", "favicon.svg", "README.md", "CLAUDE.md", "push-demo.ps1")
foreach ($f in $files) { if (-not (Test-Path $f)) { throw "$f is missing." } }
git pull --rebase --autostash -q
if ($LASTEXITCODE -ne 0) { throw "git pull did not finish (the reason is above): nothing pushed." }
git add -- $files
$gone = @(git diff --cached --name-only --diff-filter=D)
git diff --cached --quiet
if ($LASTEXITCODE -eq 0) { Write-Host "Nothing new to push."; return }
git commit -q -m "Clickable demo: EA Explorer's own screens on sample data (EA Explorer D1329)" -- ($files + $gone)
if ($LASTEXITCODE -ne 0) { throw "the commit did not finish." }
git push -q
if ($LASTEXITCODE -ne 0) { throw "the push did not finish (the reason is above)." }
Write-Host "Pushed: $((git log -1 --format='%h %s').Trim())" -ForegroundColor Green
Write-Host "On GitHub, Settings > Pages > Deploy from a branch: main, / (root), if not done yet." -ForegroundColor Cyan
