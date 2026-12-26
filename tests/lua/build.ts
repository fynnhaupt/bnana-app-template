import { join, resolve } from 'node:path';
import ts from 'typescript';
import { transpileProject } from 'typescript-to-lua';
import type { TestProject } from 'vitest/node';

const root = resolve(import.meta.dirname, '../..');

/** The bundle for the tests. Not in `dist/`, which the local server runs. */
export const SERVER_BUNDLE = join(root, 'node_modules/.tmp/lua-tests/server.lua');

/** Compiles the script as `pnpm build` does, so that the tests never run an old bundle. */
function build(): void {
  const { diagnostics } = transpileProject(join(root, 'tsconfig.server.json'), {
    noEmit: false,
    luaBundle: SERVER_BUNDLE
  });
  const errors = diagnostics.filter(({ category }) => category === ts.DiagnosticCategory.Error);
  if (errors.length > 0) {
    throw new Error(
      ts.formatDiagnostics(errors, {
        getCanonicalFileName: (fileName) => fileName,
        getCurrentDirectory: () => root,
        getNewLine: () => '\n'
      })
    );
  }
}

export default function setup(project: TestProject): void {
  build();
  project.onTestsRerun(build);
}
