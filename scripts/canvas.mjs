// shared by the three scripts: a black canvas and saving to a JPEG
import { writeFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';

export function blackCanvas(width, height) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  return { canvas, ctx };
}

export async function save(canvas, output) {
  await writeFile(output, await canvas.encode('jpeg', 92));
  console.log(`${output}  ${canvas.width}×${canvas.height}`);
}
