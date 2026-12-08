/**
 * Batch-render personalized 45-second Remotion outreach videos for every target store.
 * Usage: node render-outreach.mjs
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const prospects = JSON.parse(fs.readFileSync(new URL('./prospects.json', import.meta.url), 'utf8'));
const outDir = path.resolve('out/outreach');
fs.mkdirSync(outDir, { recursive: true });

for (const p of prospects) {
  const slug = p.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const outFile = path.join(outDir, `${slug}.mp4`);
  const propsJson = JSON.stringify({
    storeName: p.storeName,
    buyerName: p.buyerName || 'Tunde',
    productName: p.productName,
    priceFormatted: p.priceFormatted,
    platform: p.platform,
    isPersonalized: true,
    ctaUrl: 'cartping-kappa.vercel.app',
  });

  // Write temporary props file to avoid shell-quoting issues on Windows
  const propsFile = path.join(outDir, `${slug}.props.json`);
  fs.writeFileSync(propsFile, propsJson);

  console.log(`🎬 Rendering personalized video for ${p.storeName} -> ${outFile}`);
  execSync(`npx remotion render src/index.ts CartPingDemo "${outFile}" --props="${propsFile}"`, {
    stdio: 'inherit',
  });
  fs.unlinkSync(propsFile);
}

console.log(`\n✅ Rendered ${prospects.length} personalized outreach videos in ${outDir}`);
