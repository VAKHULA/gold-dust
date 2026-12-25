// SVG → picture: node scripts/svg.mjs sources/symbol.svg images/symbol.jpg
// White becomes dense gold, grey becomes sparse dust, black stays empty.
import { loadImage } from '@napi-rs/canvas';
import { blackCanvas, save } from './canvas.mjs';

const [input, output] = process.argv.slice(2);
if (!output) throw new Error('Usage: node scripts/svg.mjs input.svg output.jpg');

const image = await loadImage(input);
const { canvas, ctx } = blackCanvas(image.width, image.height);
ctx.drawImage(image, 0, 0);
await save(canvas, output);
