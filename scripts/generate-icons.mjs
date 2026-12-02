import { copyFile, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const mark = await readFile(path.join(root, "public/brand/oddjobs-mark.svg"));
const navy = { r: 7, g: 27, b: 51, alpha: 1 };

async function makeIcon({ size, ratio, out }) {
  const markSize = Math.round(size * ratio);
  const markPng = await sharp(mark, { density: 384 })
    .resize(markSize, markSize, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  await sharp({
    create: { width: size, height: size, channels: 4, background: navy },
  })
    .composite([{ input: markPng, gravity: "center" }])
    .png()
    .toFile(path.join(root, out));

  console.log(`wrote ${out} (${size}x${size})`);
}

await makeIcon({ size: 192, ratio: 0.8, out: "public/icon-192.png" });
await makeIcon({ size: 512, ratio: 0.8, out: "public/icon-512.png" });
await makeIcon({ size: 192, ratio: 0.6, out: "public/icon-maskable-192.png" });
await makeIcon({ size: 512, ratio: 0.6, out: "public/icon-maskable-512.png" });
await makeIcon({ size: 180, ratio: 0.8, out: "public/apple-touch-icon.png" });
await makeIcon({ size: 48, ratio: 0.8, out: "public/favicon-48.png" });

await copyFile(
  path.join(root, "public/icon-512.png"),
  path.join(root, "src/app/icon.png"),
);
console.log("wrote src/app/icon.png");
