import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseAst } from 'vite';

// The phone hands its own React and kit to the app. With a copy of either in `app.js`, the build works
// but the hooks fail in the game. So this checks that they are still imported, and that nothing else is.
const KIT = '@bnana-phone/kit';
const PROVIDED = /^(react(-dom)?(\/.*)?|@bnana-phone\/kit)$/;

const file = join(resolve(import.meta.dirname, '..'), 'dist/ui/app.js');

const imports = new Set<string>();
for (const node of parseAst(readFileSync(file, 'utf8')).body) {
  if (
    (node.type === 'ImportDeclaration' ||
      node.type === 'ExportNamedDeclaration' ||
      node.type === 'ExportAllDeclaration') &&
    node.source !== null
  ) {
    imports.add(String(node.source.value));
  }
}

const problems = [...imports]
  .filter((name) => !PROVIDED.test(name))
  .map((name) => `It imports "${name}", which the phone doesn't provide.`);
if (!imports.has(KIT)) problems.push(`It doesn't import "${KIT}": is a copy of it inside?`);
if (!imports.has('react') && !imports.has('react/jsx-runtime')) {
  problems.push(`It doesn't import React: is a copy of it inside?`);
}

if (problems.length > 0) {
  console.error(`${file} would not work in the phone:\n${problems.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`app.js imports only what the phone provides: ${[...imports].join(', ')}`);
}
