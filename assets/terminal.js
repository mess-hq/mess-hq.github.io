// Canvas preserves the fine stippling when scaling the supplied transparent
// plate down. Keep the static image and its accessible name as the fallback.
const image = document.querySelector('.rig img');
const canvas = document.createElement('canvas');
const context = canvas.getContext('2d');

function printPlate() {
  if (!context || !image.naturalWidth) return;
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', image.alt);
  image.before(canvas);
  image.hidden = true;
}

canvas.addEventListener('contextlost', () => {
  canvas.remove();
  image.hidden = false;
});
image.addEventListener('load', printPlate);
if (image.complete) printPlate();
