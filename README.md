# Music Playlist UI

A lightweight, responsive Music Playlist UI built with plain HTML, CSS, and JavaScript.

## Features

- Playlist with multiple tracks (placeholder MP3 links)
- Now Playing area with cover, title, and artist
- Play/Pause, Next, Previous, Shuffle, Repeat controls
- Progress bar with seek and real-time time display
- Volume control
- Keyboard shortcuts (Space: play/pause, Arrow keys: seek, N/P: next/prev)
- Accessible playlist items (keyboard + screen reader friendly)

## Running

Open `index.html` in a modern browser (Chrome/Edge/Firefox). No build step required.

If you use local audio files, consider running a static server to avoid metadata/CORS issues. Example (PowerShell):

```powershell
# from the project folder
# Option A: quick Python server (if python is available)
python -m http.server 8000

# Option B: use the provided helper scripts (PowerShell)
.# Download sample MP3s into assets/ and start server
.\fetch-samples.ps1
.\serve.ps1
```

## Adding songs

Edit `script.js` and modify the `songs` array at the top. Each item should have:

- `title` - string
- `artist` - string
- `src` - URL or relative path to an MP3
- `cover` - URL or relative path to an image

## Development / Tests

Open Developer Tools Console and run:

- `runFormatTimeTests()` — unit tests for the time formatter
- `runAllTests()` — runs available smoke tests and prints guidance

## Notes

This is a client-only demo. For a production app, load song lists from a server, handle CORS, and add user authentication and persistence for settings.

## Helper scripts (PowerShell)

- `fetch-samples.ps1` — downloads two sample MP3s into `assets/` (uses Invoke-WebRequest).
- `serve.ps1` — starts a simple Python HTTP server on port 8000 (requires Python in PATH).

After running `fetch-samples.ps1`, start `serve.ps1`, then open `http://localhost:8000/index.html` in your browser to test local playback and metadata loading.

Note on playback stalls
----------------------
If audio pauses or stalls shortly after starting, a common cause is that the HTTP server serving the audio does not support HTTP Range requests. Range requests are used by browsers to request only portions of a media file (for seeking and efficient buffering). The `range_server.py` provided in this repo implements Range support; `serve.ps1` will attempt to run it automatically. Using the Range-capable server should eliminate long buffering pauses.
