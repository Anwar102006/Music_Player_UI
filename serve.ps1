# Serve the current folder over HTTP using Python's http.server
# Usage (PowerShell):
#   .\serve.ps1
# This will open port 8000. If python is not in PATH, install Python, or run your preferred static server.

$port = 8000
try {
    Write-Host "Starting range-capable Python server on http://localhost:$port/ (range_server.py)"
    python range_server.py $port
} catch {
    Write-Warning "Failed to start range_server.py. Falling back to python -m http.server"
    try { python -m http.server $port } catch { Write-Warning "Failed to start python -m http.server. Ensure Python is installed." }
}
