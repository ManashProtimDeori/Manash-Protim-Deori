// Keep a single player across the exhibition and its navigation controls.
(() => {
  let player;
  function setEnabled(enabled) {
    if (!enabled) {
      player?.remove();
      player = undefined;
      return;
    }
    if (player) return;
    player = document.createElement('iframe');
    player.title = 'Japanese Zen Music · Ambient With Flute';
    player.src = 'https://www.youtube.com/embed/kIQS15N5qYQ?autoplay=1&playsinline=1&loop=1&playlist=kIQS15N5qYQ';
    player.allow = 'autoplay; encrypted-media; fullscreen';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.style.cssText = 'position:fixed;right:12px;bottom:68px;width:min(260px,75vw);height:200px;border:0;border-radius:8px;z-index:9999;background:#111';
    document.body.append(player);
  }
  window.portfolioSoundtrack = {setEnabled};
  window.addEventListener('pagehide', () => setEnabled(false));
})();
