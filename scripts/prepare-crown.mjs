import { mkdir, writeFile } from 'node:fs/promises';

if (process.env.CROWN_PASSWORD?.trim()) {
  await import('./generate-crown-lock.mjs');
} else {
  const folder = new URL('../src/generated/', import.meta.url);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('crown-lock.ts', folder), 'export const crownLock = null;\n');
  console.log('Crown is disabled for this build; set CROWN_PASSWORD to enable it.');
}
