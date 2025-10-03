// Music Playlist UI - script.js
// Clean, modular JavaScript to control audio playback and UI interactions.

// ======= Data / Playlist =======
// Placeholder songs - replace `src` with real URLs or local file paths.
// The playlist contains two local sample files (assets/) with remote fallbacks.
// You can run `fetch-samples.ps1` to download the sample MP3s into assets/ if you want local copies.
const songs = [
  {
    title: "Little Light",
    artist: "Placeholder Artist",
    // prefer local copy (assets/song1.mp3) when served via HTTP server; fallback to remote if not available
    localSrc: 'assets/song1.mp3',
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/cover1/400/400"
  },
  {
    title: "Ocean Drive",
    artist: "Synthwave",
    localSrc: 'assets/song2.mp3',
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/cover2/400/400"
  },
  {
    title: "Nightfall",
    artist: "Chillhop",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/cover3/400/400"
  },
  {
    title: "Sunrise",
    artist: "Indie",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    cover: "https://picsum.photos/seed/cover4/400/400"
  }
];

// ======= Elements =======
const audio = document.getElementById('audio');
const playlistEl = document.getElementById('playlist');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const coverEl = document.getElementById('cover');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const progressEl = document.getElementById('progress');
const progressWrap = document.getElementById('progress-wrap');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeRange = document.getElementById('volume-range');
const shuffleBtn = document.getElementById('shuffle');
const repeatBtn = document.getElementById('repeat');

// ======= State =======
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let repeatMode = 'off'; // off | one | all

// ======= Helpers =======
function formatTime(seconds){
  if (isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

// ======= Playlist Rendering =======
function renderPlaylist(){
  playlistEl.innerHTML = '';
  songs.forEach((s, i) => {
    const li = document.createElement('li');
    li.dataset.index = i;
    li.setAttribute('role','button');
    li.tabIndex = 0;
    if (i === currentIndex) li.classList.add('playing');

    const img = document.createElement('img');
    img.src = s.cover;
    img.alt = `${s.title} cover`;
    img.className = 'track-thumb';

    const meta = document.createElement('div');
    meta.className = 'track-meta';
    const t = document.createElement('div'); t.className = 'meta-title'; t.textContent = s.title;
    const a = document.createElement('div'); a.className = 'meta-artist'; a.textContent = s.artist;
    meta.appendChild(t); meta.appendChild(a);

    const dur = document.createElement('div'); dur.className = 'track-duration'; dur.textContent = '—';
    dur.dataset.src = s.src; // used to lazy-load duration

    li.appendChild(img); li.appendChild(meta); li.appendChild(dur);

    // click to play this track
    li.addEventListener('click', () => playIndex(i));
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { playIndex(i); } });

    playlistEl.appendChild(li);
  });
}

// ======= Load Track =======
function loadTrack(index){
  const track = songs[index];
  // Prefer localSrc if provided (works when serving the folder over HTTP).
  // If the local file fails to load, the audio error handler will swap to the remote `src` fallback.
  audio.src = track.localSrc || track.src;
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  coverEl.src = track.cover;
  // update playlist highlight
  document.querySelectorAll('#playlist li').forEach(li => li.classList.remove('playing'));
  const curLi = document.querySelector(`#playlist li[data-index='${index}']`);
  if (curLi) curLi.classList.add('playing');
}

// ======= Play/Pause =======
function play(){
  // Ensure audio is loaded before attempting to play
  try {
    audio.load();
  } catch (e) { console.debug('audio.load() not supported', e); }

  // Use the async play() promise and handle rejections (browsers may block play)
  audio.play().then(() => {
    isPlaying = true;
    playBtn.textContent = '⏸';
    playBtn.setAttribute('title','Pause');
    playBtn.classList.add('playing');
  }).catch(async (err) => {
    console.warn('play() promise rejected, attempting to resume after short delay', err);
    // small backoff and try again; this helps when the server is still buffering
    await new Promise(r => setTimeout(r, 800));
    try { await audio.play();
      isPlaying = true;
      playBtn.textContent = '⏸';
      playBtn.setAttribute('title','Pause');
      playBtn.classList.add('playing');
    } catch (e) { console.error('Play failed after retry', e); }
  });
}
function pause(){
  audio.pause();
  isPlaying = false;
  playBtn.textContent = '▶️';
  playBtn.setAttribute('title','Play');
  playBtn.classList.remove('playing');
}
function togglePlay(){
  if (isPlaying) pause(); else play();
}

// ======= Navigation =======
function playIndex(i){
  currentIndex = i;
  loadTrack(currentIndex);
  play();
}
function next(){
  if (isShuffle){
    currentIndex = Math.floor(Math.random() * songs.length);
  } else {
    currentIndex = (currentIndex + 1) % songs.length;
  }
  loadTrack(currentIndex);
  play();
}
function prev(){
  if (audio.currentTime > 3) { audio.currentTime = 0; play(); return; }
  if (isShuffle){
    currentIndex = Math.floor(Math.random() * songs.length);
  } else {
    currentIndex = (currentIndex - 1 + songs.length) % songs.length;
  }
  loadTrack(currentIndex);
  play();
}

// ======= Progress & Seeking =======
function updateProgress(){
  const pct = (audio.currentTime / audio.duration) * 100 || 0;
  progressEl.style.width = `${pct}%`;
  currentTimeEl.textContent = formatTime(audio.currentTime);
}
function seek(e){
  // support click or keyboard left/right when focused
  const rect = progressWrap.getBoundingClientRect();
  const x = (e instanceof MouseEvent) ? (e.clientX - rect.left) : null;
  if (x === null){ return; }
  const pct = Math.min(Math.max(0, x / rect.width), 1);
  audio.currentTime = pct * audio.duration;
}

// ======= Volume =======
function setVolume(v){
  audio.volume = v;
}

// ======= Shuffle / Repeat =======
function toggleShuffle(){
  isShuffle = !isShuffle;
  shuffleBtn.style.opacity = isShuffle ? '1' : '0.6';
}
function toggleRepeat(){
  if (repeatMode === 'off') repeatMode = 'all';
  else if (repeatMode === 'all') repeatMode = 'one';
  else repeatMode = 'off';
  repeatBtn.textContent = repeatMode === 'one' ? '🔂' : '🔁';
  repeatBtn.style.opacity = repeatMode === 'off' ? '0.6' : '1';
}

// ======= Events =======
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prev);
nextBtn.addEventListener('click', next);
shuffleBtn.addEventListener('click', toggleShuffle);
repeatBtn.addEventListener('click', toggleRepeat);
volumeRange.addEventListener('input', (e) => setVolume(e.target.value));

// progress click / keyboard
// Support mouse click seeking on the progress bar
progressWrap.addEventListener('click', (e) => seek(e));
progressWrap.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
  if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
});

// audio timeupdate to update progress bar
audio.addEventListener('timeupdate', updateProgress);

// audio error handling: if loading a local file fails, try the remote fallback
audio.addEventListener('error', () => {
  const track = songs[currentIndex];
  if (track && track.localSrc && audio.src && audio.src.includes(track.localSrc)){
    console.warn('Local audio failed to load, switching to remote fallback for', track.title);
    audio.src = track.src; // fallback to remote URL
    audio.load();
    play();
  } else {
    console.error('Audio playback error for', track ? track.title : 'unknown track');
  }
});

// Handle buffering/waiting to retry playback quickly
let stalledRetries = 0;
audio.addEventListener('waiting', () => {
  console.warn('audio waiting (buffering)... stalledRetries=', stalledRetries);
  // If we've retried a few times already, don't spam retries
  if (stalledRetries < 3) {
    stalledRetries++;
    // try to nudge the browser to load more data
    try { audio.load(); } catch(e){}
    setTimeout(() => {
      audio.play().catch(e => console.warn('retry play after waiting failed', e));
    }, 700 * stalledRetries);
  }
});

audio.addEventListener('playing', () => { stalledRetries = 0; });

// If playback stalls without network errors, log for diagnosis
audio.addEventListener('stalled', () => {
  console.warn('audio stalled event fired — server may not support Range requests. Consider using the provided range-capable server.');
});

// when metadata loaded, show duration and populate list durations lazily
audio.addEventListener('loadedmetadata', () => {
  durationEl.textContent = formatTime(audio.duration);
});

// auto next on end
audio.addEventListener('ended', () => {
  if (repeatMode === 'one'){
    audio.currentTime = 0; play();
  } else if (repeatMode === 'all'){
    next();
  } else {
    // off
    if (currentIndex < songs.length - 1) next(); else pause();
  }
});

// populate playlist durations by creating a temporary audio element to load metadata
function populateDurations(){
  const items = document.querySelectorAll('#playlist .track-duration');
  items.forEach(item => {
    const src = item.dataset.src;
    const tmp = document.createElement('audio');
    tmp.src = src;
    tmp.preload = 'metadata';
    tmp.addEventListener('loadedmetadata', () => {
      item.textContent = formatTime(tmp.duration);
      tmp.remove();
    });
  });
}

// init
function init(){
  renderPlaylist();
  loadTrack(currentIndex);
  populateDurations();
  setVolume(volumeRange.value);
}

init();

// Accessibility: keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return; // skip when typing
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  if (e.code === 'ArrowRight') { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5); }
  if (e.code === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 5); }
  if (e.code === 'KeyN') next();
  if (e.code === 'KeyP') prev();
});

// ======= Test helpers (small smoke tests) =======
// These helpers allow quick manual tests in the browser console.
// Example: open DevTools Console and run `runAllTests()` or `runFormatTimeTests()`.
function runFormatTimeTests(){
  const cases = [
    {in:0, out:'0:00'},
    {in:5, out:'0:05'},
    {in:65, out:'1:05'},
    {in:125.7, out:'2:05'},
    {in: NaN, out: '0:00'}
  ];
  const results = cases.map(c => ({input:c.in, expected:c.out, actual: formatTime(c.in)}));
  console.table(results);
  return results.every(r => r.expected === r.actual);
}

function runAllTests(){
  console.log('Running tests...');
  const fOK = runFormatTimeTests();
  console.log('formatTime tests', fOK ? 'PASS' : 'FAIL');
  console.log('Manual tests: try clicking tracks, using Space to play/pause, Arrow keys to seek.');
}

// Expose to window for easy manual testing from console
window.runFormatTimeTests = runFormatTimeTests;
window.runAllTests = runAllTests;

/* End of script.js */
