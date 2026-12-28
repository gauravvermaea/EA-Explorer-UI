# The UI prototype pushed to GitHub: only the prototype's own files.
Set-Location "C:\Users\gaura\Github\EA-Explorer-UI"
$ErrorActionPreference = "Stop"
$files = @("index.html", "css/app.css", "js/data.js", "js/app.js", "js/demos.js", "tests/prototype.test.mjs",
           "README.md", "CLAUDE.md", "push-prototype.ps1")
foreach ($f in $files) { if (-not (Test-Path $f)) { throw "$f is missing." } }
git pull --rebase --autostash -q
if ($LASTEXITCODE -ne 0) { throw "git pull did not finish (the reason is above): nothing pushed." }
git add -- $files
git diff --cached --quiet -- $files
if ($LASTEXITCODE -eq 0) { Write-Host "Nothing new to push."; return }
git commit -q -m "UI prototype: every screen clickable, the master demo project and model, a demo per function (EA Explorer D1328)" -- $files
if ($LASTEXITCODE -ne 0) { throw "the commit did not finish." }
git push -q
if ($LASTEXITCODE -ne 0) { throw "the push did not finish (the reason is above)." }
Write-Host "Pushed: $((git log -1 --format='%h %s').Trim())" -ForegroundColor Green
