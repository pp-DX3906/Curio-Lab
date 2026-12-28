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

// 创作页复用图鉴的徽章规则。作品数据始终留在原模块。
if (/\/(world|visual-[\w-]+|character|collab-[\w-]+)\.html$/.test(location.pathname)
    && !document.querySelector('script[src*="collection-badges.js?v=20261228"]')) {
  const badges = document.createElement('script');
  badges.src = 'collection-badges.js?v=20261228';
  document.head.append(badges);
}
