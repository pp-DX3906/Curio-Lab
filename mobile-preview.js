(() => {
  const style = document.documentElement.style;
  const phoneWidth = 390;
  const framedPhoneHeight = 846;
  const desktopGutters = 24;

  function fitPreview() {
    style.setProperty('--zoom', Math.min(1, innerWidth / phoneWidth));
    const availableHeight = Math.max(1, innerHeight - desktopGutters);
    style.setProperty('--desktop-preview-zoom', Math.min(0.92, availableHeight / framedPhoneHeight));
  }

  fitPreview();
  window.addEventListener('resize', fitPreview);
})();
