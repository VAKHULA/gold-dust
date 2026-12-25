// Text → picture: node scripts/text.mjs "GOLD\nRUSH" images/title.jpg
import { blackCanvas, save } from './canvas.mjs';

const [text, output] = process.argv.slice(2);
if (!output) throw new Error('Usage: node scripts/text.mjs "TEXT\\nTEXT" output.jpg');

const lines = text.split('\\n');
const LINE_HEIGHT = 273;
const PADDING = 83;

/** Text settings: needed both for measuring and for drawing. */
function setUpText(ctx) {
  ctx.font = '600 260px Georgia, "Times New Roman", serif';
  ctx.letterSpacing = '10px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  return ctx;
}

const ruler = setUpText(blackCanvas(1, 1).ctx);
const longestLine = Math.max(...lines.map((line) => ruler.measureText(line).width));
const width = Math.ceil(longestLine + PADDING * 2);
const height = LINE_HEIGHT * lines.length + PADDING * 2;

const { canvas, ctx } = blackCanvas(width, height);
setUpText(ctx);
ctx.fillStyle = '#fff';
lines.forEach((line, i) => ctx.fillText(line, width / 2, PADDING + LINE_HEIGHT * (i + 0.5)));
await save(canvas, output);
