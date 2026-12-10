(() => {
  const home = document.getElementById('view-home');
  const stage = document.getElementById('phantomFilm');
  const toggle = document.getElementById('playPhantomFilm');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clipStart = 38;
  const clipEnd = 47;
  let playerPromise;
  let playing = false;
  let ended = false;
  let busy = false;

  function showPlayback(isPlaying) {
    playing = isPlaying;
    toggle.setAttribute('aria-label', isPlaying ? 'Pause background film' : 'Play background film');
  }

  function loadPlayerSdk() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://player.vimeo.com/api/player.js';
      script.onload = () => resolve(window.Vimeo.Player);
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function createPlayer() {
    const Player = await loadPlayerSdk();
    const frame = document.createElement('iframe');
    frame.title = 'Rolls-Royce Phantom background film';
    frame.src = `https://player.vimeo.com/video/263240319?background=1&muted=1&autoplay=1&autopause=0&loop=0&dnt=1#t=${clipStart}s`;
    frame.allow = 'autoplay; encrypted-media';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.tabIndex = -1;
    stage.append(frame);

    const player = new Player(frame);
    player.on('play', () => {
      showPlayback(true);
      if (home.hidden) player.pause().catch(() => {});
    });
    player.on('pause', () => showPlayback(false));
    player.on('timeupdate', ({ seconds }) => {
      if (ended || !playing || seconds < clipStart + 0.1) return;
      if (seconds >= clipEnd) {
        ended = true;
        stage.classList.remove('is-visible');
        player.pause().catch(() => {});
        return;
      }
      stage.classList.add('is-visible');
    });
    await player.ready();
    return player;
  }

  async function changePlayback(autoplay = false) {
    if (busy) return;
    busy = true;
    try {
      if (!playerPromise) {
        if (home.hidden || (autoplay && reducedMotion.matches)) return;
        playerPromise = createPlayer();
        await playerPromise;
        return;
      }
      const player = await playerPromise;
      if (playing) {
        await player.pause();
      } else if (!home.hidden) {
        if (ended) {
          await player.setCurrentTime(clipStart);
          ended = false;
        }
        await player.play();
      }
    } catch {
      showPlayback(false);
      stage.classList.remove('is-visible');
    } finally {
      busy = false;
    }
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => changePlayback());
  if (!home.hidden && !reducedMotion.matches && !navigator.connection?.saveData) {
    changePlayback(true);
  }
  new MutationObserver(() => {
    if (home.hidden && playing) changePlayback();
  }).observe(home, { attributeFilter: ['hidden'] });
})();
