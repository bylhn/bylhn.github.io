// Each row shares one ground anchor (42,106). Columns 0–7 are one
// left/right cycle; column 8 is the resting silhouette.
const coastalGait = (() => {
  const tileWidth = 84, tileHeight = 119;
  const directions = ['side', 'front', 'back'];
  const sheet = new Image();
  const cache = new Map();
  sheet.src = 'coast/byeol-gait.png';

  function frame(direction, column, mood) {
    if (!sheet.complete || !sheet.naturalWidth) return '';
    const key = [direction, column, mood].join('/');
    if (cache.has(key)) return cache.get(key);
    const tile = document.createElement('canvas');
    tile.width = tileWidth;
    tile.height = tileHeight;
    const brush = tile.getContext('2d');
    brush.drawImage(sheet, column * tileWidth, directions.indexOf(direction) * tileHeight,
      tileWidth, tileHeight, 0, 0, tileWidth, tileHeight);
    if (mood && direction !== 'back') {
      // Follow the head's one-pixel weight shift. Keep both legs in this frame.
      const bob = column === 8 ? 0 : Math.round(Math.cos(column * Math.PI / 2));
      const cheek = direction === 'side' ? 52 : 31;
      const mouth = direction === 'side' ? 57 : 42;
      brush.translate(0, bob);
      if (mood === 'happy') {
        brush.fillStyle = 'rgba(233,128,112,.65)';
        brush.fillRect(cheek, 31, 3, 1);
        if (direction === 'front') brush.fillRect(50, 31, 3, 1);
      } else if (mood === 'surprised') {
        brush.fillStyle = '#a9654f';
        brush.fillRect(mouth, 34, 2, 2);
      } else if (mood === 'crying') {
        brush.fillStyle = '#add5dd';
        brush.fillRect(direction === 'side' ? 53 : 49, 29, 1, 3);
      }
    }
    const src = tile.toDataURL();
    cache.set(key, src);
    return src;
  }
  return {frame, stepRatio: 28 / tileHeight};
})();
