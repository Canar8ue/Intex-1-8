param(
  [string]$VersionTag = "v1",
  [string]$ArtifactDir = "C:\Users\jarin\.gemini\antigravity\brain\cbca9087-3ec0-4def-b410-6e85a692c4c5\scratch",
  [string]$DemoPreviewAudioDir = ""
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

# Ensure Elastic Beanstalk Nginx proxy allows WAV voice notes & offline photo sync batches (up to 20 MB)
$nginxConfDir = Join-Path $stageDir ".platform\nginx\conf.d"
New-Item -ItemType Directory -Force -Path $nginxConfDir | Out-Null
Set-Content -Path (Join-Path $nginxConfDir "proxy.conf") -Value "client_max_body_size 20M;`n" -NoNewline -Encoding ASCII

if ($DemoPreviewAudioDir -and (Test-Path $DemoPreviewAudioDir)) {
  $previewTarget = Join-Path $stageDir "public\__demo-preview"
  New-Item -ItemType Directory -Force -Path $previewTarget | Out-Null
  Get-ChildItem -Path $DemoPreviewAudioDir -File | Where-Object { $_.Extension -in @(".mp3", ".json") } | ForEach-Object {
    Copy-Item $_.FullName (Join-Path $previewTarget $_.Name)
  }
  Write-Host "Bundled local demo preview audio into public/__demo-preview"
}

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
