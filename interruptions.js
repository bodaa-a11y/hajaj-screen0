import { VideoPlayer } from './video.js';

const WEBSITE_INTERVAL = 5 * 60 * 1000;
const FADE_DURATION = 380;
const playlistUrl = new URL('./config/playlist.json', import.meta.url);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function readPlaylist() {
  const response = await fetch(playlistUrl, {
    cache: 'no-cache',
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error('Playlist unavailable');
  const records = await response.json();
  if (!Array.isArray(records)) throw new Error('Invalid playlist');
  return records
    .filter(entry => entry?.enabled && /^\/assets\/videos\/[^/]+\.mp4$/i.test(entry.path))
    .sort((a, b) => a.order - b.order)
    .map(entry => ({
      ...entry,
      path: new URL('..' + entry.path, playlistUrl).href,
      audio: entry.audio || { enabled: false, volume: 0 },
    }));
}

export function startInterruptions({ website, video, onInterrupt, onReturn }) {
  const root = document.documentElement;
  const player = new VideoPlayer(video);
  const lifetime = new AbortController();
  const fade = matchMedia('(prefers-reduced-motion: reduce)');
  let playlist = [];
  let nextId;
  let nextTimer;
  let preloadTimer;
  let playlistPromise;
  let savedFocus;

  try { nextId = sessionStorage.getItem('hajaj-next-clip'); } catch {}

  function refreshPlaylist() {
    playlistPromise ??= readPlaylist()
      .then(entries => { playlist = entries; })
      .catch(() => {})
      .finally(() => { playlistPromise = null; });
    return playlistPromise;
  }

  function nextIndex() {
    return Math.max(0, playlist.findIndex(entry => entry.id === nextId));
  }

  function schedule() {
    if (lifetime.signal.aborted) return;
    refreshPlaylist();
    preloadTimer = setTimeout(() => {
      const entry = playlist[nextIndex()];
      if (entry) player.prepare(entry);
    }, WEBSITE_INTERVAL - 12000);
    nextTimer = setTimeout(interrupt, WEBSITE_INTERVAL);
  }

  async function interrupt() {
    const entry = playlist[nextIndex()];
    if (!entry) {
      schedule();
      return;
    }

    nextId = playlist[(nextIndex() + 1) % playlist.length].id;
    try { sessionStorage.setItem('hajaj-next-clip', nextId); } catch {}

    const duration = fade.matches ? 0 : FADE_DURATION;
    savedFocus = website.contains(document.activeElement) ? document.activeElement : null;
    website.inert = true;
    onInterrupt();
    root.dataset.displayPhase = 'leaving';
    try {
      await sleep(duration);
      if (lifetime.signal.aborted) return;
      root.dataset.displayPhase = 'loading';
      const playing = await player.start(entry, { enabled: false, volume: 1 }, lifetime.signal);
      if (playing) {
        root.dataset.displayPhase = 'video';
        root.dataset.video = entry.id;
        await player.finished;
      }
    } catch (error) {
      if (!lifetime.signal.aborted) console.warn('Motion clip skipped:', entry.id, error.name);
    } finally {
      if (!lifetime.signal.aborted) {
        root.dataset.displayPhase = 'closing';
        await sleep(duration);
        player.release();
        delete root.dataset.video;
        root.dataset.displayPhase = 'returning';
        await sleep(duration);
        if (!lifetime.signal.aborted) {
          root.dataset.displayPhase = 'website';
          website.inert = false;
          savedFocus?.focus({ preventScroll: true });
          onReturn();
          schedule();
        }
      }
    }
  }

  addEventListener('pagehide', event => {
    if (event.persisted) return;
    lifetime.abort();
    clearTimeout(nextTimer);
    clearTimeout(preloadTimer);
    player.release();
  });

  root.dataset.displayPhase = 'website';
  schedule();
}
