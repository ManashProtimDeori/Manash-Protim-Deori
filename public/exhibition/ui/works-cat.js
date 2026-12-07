// Load the portfolio only when the visitor reaches the end of the water gallery.
(() => {
  const end = document.getElementById('muiEnd');
  if (!end) return;
  let frame;
  function update() {
    if (document.body.dataset.end !== '1' || frame) return;
    frame = document.createElement('iframe');
    frame.title = 'Manash Protim Deori — Selected work';
    frame.src = '/exhibition/index-layout/portfolio.html';
    frame.style.cssText = 'display:block;width:100%;height:100dvh;border:0;background:#0a0f18';
    end.replaceChildren(frame);
    end.scrollTop = 0;
    end.style.cssText += ';height:100dvh;padding:0;overflow:hidden';
  }
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== frame?.contentWindow || event.data !== 'portfolio:return-to-gallery') return;
    window.portfolioCatalogueOpen = false;
    window.__toCat = false;
    document.body.dataset.end = '';
    scrollTo({top: Math.max(0, document.documentElement.scrollHeight - innerHeight * 3), behavior:'instant'});
  });
  new MutationObserver(update).observe(document.body, {attributes:true,attributeFilter:['data-end']});
  update();
})();
