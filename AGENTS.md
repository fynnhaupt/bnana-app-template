## Project

A template for a custom app of the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM). The app is a resource with client and server scripts in TypeScript, compiled to Lua by TypeScriptToLua, and a React module that the phone loads into its own page. The app registers itself with `bnana-phone-data`, but that one doesn't take it yet, and the phone (`bnana-phone-core`) can't load custom apps, so nothing here has run in the phone.

## Stack

pnpm, Node 26.

- Language: TypeScript 6
- Scripts: `typescript-to-lua`, Lua 5.4 target, one Lua bundle per side
- App: React 19 and `@bnana-phone/kit`, both provided by the phone; built with Vite 8 into one ES module without imports
- Types: `@americasm-sdk/tstl-types` and `@bnana-phone/contracts` (scripts), `@americasm-sdk/ts-types` (app). The kit and the contracts come from a commit on GitHub until their next prerelease is on npm; then also remove the override in `pnpm-workspace.yaml`
- Tooling: `eslint` (`typescript-eslint`, React Hooks), `prettier`, `husky`, `lint-staged`

Tests: Vitest, which runs the compiled server script in Lua 5.4 through `wasmoon`. The app and the client script have none.

## Layout

- `src/ui/` — the app, built to `dist/ui/app.js` and `dist/ui/app.css`; `main.ts` exports it as `default` with its screens, `call-client.ts` calls the client script
- `src/client/` — client script, bundled to `dist/client.lua`
- `src/server/` — server script, bundled to `dist/server.lua`; `register/` registers the app with `bnana-phone-data`
- Inside, both are built the same way (rules under [Scripts](#scripts)): `main.ts` only starts the features, `<feature>/` has one folder per feature with its `index.ts`, and `types/` the declaration files of the side
- `src/shared/types/` — types that the app and both scripts use; there is no shared script
- `tests/lua/` — tests of the server script, with a fake game; not in `src/server`, where TSTL would compile them into the bundle
- `stream/` — streamed assets, optional; copied into `build/` when it exists and declared under `[stream]` in `resource.toml`
- `scripts/` — Node build helpers: `clean.ts` removes `dist/`, `check-app.ts` checks that `app.js` imports nothing and looks for a React inside it, `pack.ts` copies `dist/`, `stream/` (if present), `resource.toml`, README and license into `build/`, `version.ts` copies the version into `resource.toml`
- `resource.toml` — the resource manifest; see https://americasm.tech/docs#manifest
- `tsconfig.*.json` — one project per target: `client`, `server` (TSTL), `ui` (Vite), `node` (`vite.config.ts`, `vitest.config.ts`, `scripts/` and `tests/`)

`dist/` and `build/` are generated; do not edit them. When you add a script file or an asset, check that `resource.toml` still lists what the resource needs.

## Commands

| Command           | Purpose                                                                  |
| ----------------- | ------------------------------------------------------------------------ |
| `pnpm dev`        | Watch and rebuild the app and both Lua bundles                           |
| `pnpm build`      | Clean `dist/`, build the app and the Lua bundles, pack into `build/`     |
| `pnpm build:ui`   | Build only the app and check it; same for `build:client`, `build:server` |
| `pnpm test`       | Run all tests once; `test:watch` watches                                 |
| `pnpm type-check` | Types of the Vite and Vitest configs, `scripts/` and `tests/`            |
| `pnpm lint`       | ESLint, zero warnings allowed                                            |
| `pnpm lint:fix`   | ESLint with fixes                                                        |
| `pnpm format`     | Prettier check                                                           |
| `pnpm format:fix` | Prettier                                                                 |

TSTL reports type errors of the scripts when it compiles, and `vite-plugin-checker` those of the app when Vite builds it. `pnpm type-check` covers what neither sees.

A Husky pre-commit hook runs lint-staged: ESLint with fixes and Prettier on staged code, Prettier on other staged files.

## Conventions

- Run `pnpm lint`, `pnpm format`, `pnpm type-check`, `pnpm test` and `pnpm build` before you call a change done.
- This is a template people learn from: keep the example small, and keep the list under "Using this template" in the README complete when a new place names the template.

### App

- React and the kit come from the phone: the plugin of the kit makes `app.js` take them from there when it is loaded, as the page can't resolve an import. Never bundle either, and add no library that does: hooks fail with two copies of React. React's types are only a dev dependency.
- Build screens from the components of the kit. Styles go in CSS modules, so that they only apply inside the app.
- The app has no page: call the client script with `callClient` of `src/ui/call-client.ts`, which knows the types of its callbacks, not with `callResource` of the kit. `SendNUIMessage` doesn't reach it: tell it something with `sendToApp` of `bnana-phone-core`, which a screen gets with `useResourceNews`. News is lost while the screen isn't shown, so also load when it opens.
- The screens are unmounted while another screen or app is open. After waiting for an answer, a screen checks that it is still shown before it navigates.
- A photo is a URL or a reference `photo:<uuid>`: save the text, and show it with `Picture`, never with `<img>`.
- A screen in `handles` of `src/server/register/index.ts` has to be in `screens` of `src/ui/main.ts` by the same name. Nothing checks that.
- What is drawn on a canvas doesn't show on the phone: use SVG or elements.

### Scripts

For `src/client` and `src/server`:

- `main.ts` only calls the `start<Feature>()` of each feature. It has no logic of its own.
- A feature is a folder, also when it is small. Its `index.ts` exports `start<Feature>()`, which registers its events and NUI callbacks. A feature that runs on more than one side has the same folder name on each, such as `posts/`.
- Nothing happens on import: a file has only constants, state and functions at its top level.
- A feature imports from another one only through its `index.ts`. Never export a `let`.
- A side never imports from the other one; they talk through events.
- The server decides, the client only asks. A client can send anything, so the server checks the type of every argument of a net event, and takes the player from `source`, never from the arguments.
- Declare events and NUI callbacks once, in `types/` of the side that handles or registers them, and name that file in the comment. Prefix events with the name of the resource.
- Write `this: void` first in every named function, so TypeScriptToLua calls it with `.` and not `:`.
- Use only what TypeScriptToLua supports, and no Node or DOM APIs.
- The client script works without `bnana-phone-core`: a call to an export that isn't there raises an error, so catch it.
- Only `register/` calls `bnana-phone-data`. The resource never starts without it, but goes on when it stops later. A call to an export that it doesn't have raises an error, so catch it and print what that means.
- File names are in kebab-case and don't repeat the name of their folder.

### Tests

Tests run the bundle, compiled anew before each run, and use it from outside: `startServer` of `game.ts` starts it in a Lua VM of its own, and `ask` sends an event as the client script does. `game.lua` has only the functions the script uses: a missing one fails the test with its name, so add it there, as AmericasM documents it.
