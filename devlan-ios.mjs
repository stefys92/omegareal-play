// DevLAN V254: bounded texture decode/upload profile for iOS/iPadOS.
export function isAppleMobile(nav = navigator) {
  return /iPhone|iPad|iPod/i.test(nav.userAgent || '') ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
}
export function installAppleMobileTextures(T, {maxSide = 512} = {}) {
  const resized = new WeakMap();
  function limit(image) {
    if (!image || typeof image !== 'object') return image;
    const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
    if (!w || !h || Math.max(w,h) <= maxSide) return image;
    if (resized.has(image)) return resized.get(image);
    const scale = maxSide / Math.max(w,h);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return image;
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      resized.set(image, canvas);
      return canvas;
    } catch (e) { console.warn('DevLAN iOS: texture originale', e); return image; }
  }
  const loadTexture = T.TextureLoader.prototype.load;
  T.TextureLoader.prototype.load = function(url, onLoad, onProgress, onError) {
    return loadTexture.call(this, url, texture => {
      const image = limit(texture.image);
      if (image !== texture.image) { texture.image = image; texture.needsUpdate = true; }
      texture.anisotropy = Math.min(texture.anisotropy || 1, 2);
      onLoad?.(texture);
    }, onProgress, onError);
  };
  if (T.ImageBitmapLoader) {
    const loadBitmap = T.ImageBitmapLoader.prototype.load;
    T.ImageBitmapLoader.prototype.load = function(url, onLoad, onProgress, onError) {
      return loadBitmap.call(this, url, image => {
        const small = limit(image);
        onLoad?.(small);
      }, onProgress, onError);
    };
  }
  return limit;
}
