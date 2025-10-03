# Fetch sample MP3 files into the assets folder
# Usage (PowerShell):
#   .\fetch-samples.ps1

$assets = Join-Path $PSScriptRoot 'assets'
if (-not (Test-Path $assets)) { New-Item -ItemType Directory -Path $assets | Out-Null }

$files = @(
    @{ url = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'; out = 'song1.mp3' },
    @{ url = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'; out = 'song2.mp3' }
)

foreach ($f in $files) {
    $dest = Join-Path $assets $($f.out)
    Write-Host "Downloading $($f.url) -> $dest"
    try {
        Invoke-WebRequest -Uri $f.url -OutFile $dest -UseBasicParsing -ErrorAction Stop
        Write-Host "Saved: $dest"
    } catch {
        Write-Warning "Failed to download $($f.url): $_"
    }
}

Write-Host "Done. Start a local server (see serve.ps1) and open index.html in your browser."