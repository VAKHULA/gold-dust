// Colour photo → picture: node scripts/photo.mjs photo.jpg images/photo.jpg [options]
//   --black 10    brightness (0–100) that becomes black
//   --white 90    brightness that becomes white
//   --gamma 1     above 1 lifts the shadows
//   --detail 0    0–1: evens out the light, so that dark parts show their details too
//   --average     use the average of the colours; by default the brightest one counts, which suits dark photos
//   --crop 0,0    percent of the height to cut off at the top and at the bottom
//   --overlay f   an SVG drawn on top, for retouching; stretched to the cropped picture
import { parseArgs } from 'node:util';
import { loadImage } from '@napi-rs/canvas';
import { blackCanvas, save } from './canvas.mjs';

const MAX_WIDTH = 1400;

const { values: options, positionals: [input, output] } = parseArgs({
  allowPositionals: true,
  options: {
    black: { type: 'string', default: '0' },
    white: { type: 'string', default: '100' },
    gamma: { type: 'string', default: '1' },
    detail: { type: 'string', default: '0' },
    average: { type: 'boolean', default: false },
    crop: { type: 'string', default: '0,0' },
    overlay: { type: 'string' },
  },
});
if (!output) {
  throw new Error('Usage: node scripts/photo.mjs photo.jpg output.jpg '
    + '[--black --white --gamma --detail --average --crop --overlay]');
}
const black = Number(options.black);
const white = Number(options.white);
const gamma = Number(options.gamma);
const detail = Number(options.detail);

// crop and make smaller
const photo = await loadImage(input);
const [top, bottom] = options.crop.split(',').map((percent) => Number(percent) / 100 * photo.height);
const croppedHeight = photo.height - top - bottom;
const scale = Math.min(1, MAX_WIDTH / photo.width);
const width = Math.round(photo.width * scale);
const height = Math.round(croppedHeight * scale);
const { canvas, ctx } = blackCanvas(width, height);
ctx.drawImage(photo, 0, top, photo.width, croppedHeight, 0, 0, width, height);

// colour → brightness → tone
const image = ctx.getImageData(0, 0, width, height);
const brightness = readBrightness(image.data);
const surroundings = detail ? blur(brightness, Math.round(width / 25)) : brightness;
brightness.forEach((value, i) => {
  const evened = 0.5 * value / Math.max(surroundings[i], 0.08);   // compared with the light around it
  const mixed = value + (evened - value) * detail;
  image.data.fill(toTone(mixed) * 255, i * 4, i * 4 + 3);         // red, green and blue; alpha stays
});
ctx.putImageData(image, 0, 0);

if (options.overlay) ctx.drawImage(await loadImage(options.overlay), 0, 0, width, height);
await save(canvas, output);

/** Brightness of every pixel, 0–1. */
function readBrightness(data) {
  return Float32Array.from({ length: data.length / 4 }, (_, i) => {
    const red = data[i * 4];
    const green = data[i * 4 + 1];
    const blue = data[i * 4 + 2];
    return (options.average ? (red + green + blue) / 3 : Math.max(red, green, blue)) / 255;
  });
}

/** Stretches the brightness between --black and --white to 0–1 and applies --gamma. */
function toTone(value) {
  const stretched = (value * 100 - black) / (white - black);
  return clamp(stretched, 0, 1) ** (1 / gamma);
}

/** Average brightness around every pixel: a box blur along the rows and the columns, twice for smoothness. */
function blur(source, radius) {
  const rows = { count: height, length: width, nextLine: width, nextPixel: 1 };
  const columns = { count: width, length: height, nextLine: 1, nextPixel: width };
  return [rows, columns, rows, columns].reduce((result, lines) => blurLines(result, lines, radius), source);
}

/**
 * Box blur along parallel lines: `count` lines, `length` pixels in each. `nextLine` and `nextPixel` say
 * how far apart the neighbours are in the array.
 */
function blurLines(source, { count, length, nextLine, nextPixel }, radius) {
  const result = new Float32Array(source.length);
  for (let line = 0; line < count; line++) {
    const at = (i) => source[line * nextLine + clamp(i, 0, length - 1) * nextPixel];   // the edges repeat
    let sum = 0;
    for (let i = -radius; i <= radius; i++) sum += at(i);
    for (let i = 0; i < length; i++) {
      result[line * nextLine + i * nextPixel] = sum / (radius * 2 + 1);
      sum += at(i + radius + 1) - at(i - radius);   // the window moves on by one pixel
    }
  }
  return result;
}

function clamp(x, min, max) {
  return Math.min(max, Math.max(min, x));
}
