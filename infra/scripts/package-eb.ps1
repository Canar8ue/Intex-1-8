param(
  [string]$VersionTag = "v1",
  [string]$ArtifactDir = "C:\Users\jarin\.gemini\antigravity\brain\cbca9087-3ec0-4def-b410-6e85a692c4c5\scratch"
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$stageDir = Join-Path $ArtifactDir "eb-stage"
$zipPath = Join-Path $ArtifactDir "srca-eb-$VersionTag.zip"

Push-Location $repoRoot
try {
  npm run typecheck
  if ($LASTEXITCODE -ne 0) { throw "Typecheck failed" }
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "Build failed" }
} finally {
  Pop-Location
}

if (Test-Path $stageDir) { Remove-Item $stageDir -Recurse -Force }
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
New-Item -ItemType Directory -Force -Path $stageDir | Out-Null

Copy-Item (Join-Path $repoRoot "server\package.json") (Join-Path $stageDir "package.json")
Copy-Item (Join-Path $repoRoot "server\package-lock.json") (Join-Path $stageDir "package-lock.json")
Set-Content -Path (Join-Path $stageDir "Procfile") -Value "web: node dist/index.js" -NoNewline -Encoding ASCII

Copy-Item (Join-Path $repoRoot "server\dist") (Join-Path $stageDir "dist") -Recurse
Copy-Item (Join-Path $repoRoot "client\dist") (Join-Path $stageDir "public") -Recurse
Copy-Item (Join-Path $repoRoot "database\migrations") (Join-Path $stageDir "migrations") -Recurse

# Build ZIP with POSIX forward slashes so Linux Elastic Beanstalk unpacks directory trees reliably.
python -c "
import os, zipfile
stage = r'$stageDir'
out_zip = r'$zipPath'
with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, _, files in os.walk(stage):
        for f in files:
            full = os.path.join(root, f)
            rel = os.path.relpath(full, stage).replace(os.sep, '/')
            zf.write(full, rel)
print('ZIP created:', out_zip, os.path.getsize(out_zip), 'bytes')
"
if ($LASTEXITCODE -ne 0) { throw "ZIP packaging failed" }
