# Bnana Phone app template

## What is this?

A starter resource for your own app on the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM). You write the app with React and the kit of the phone, and its client and server scripts in TypeScript, which [TypeScriptToLua](https://typescripttolua.github.io) compiles to Lua.

An app is a resource of its own, but it has no NUI page. It brings a JavaScript module, `app.js`, which the phone loads into its own page and shows like a built-in app.

The example shows what everybody has posted. On its second screen, "New post", the player chooses a photo and posts it. Other apps can open that screen too, to share a photo:

1. When the resource starts, its server script registers the app: its name, icon and files, and that it takes shared photos.
2. The app calls a NUI callback of its client script, with `callResource` of the kit.
3. The client script asks the server script with a net event.
4. The server script checks the request, keeps the post and answers.
5. It also tells every client that there is a new post. The client script passes that on with the export `sendToApp` of the phone, and an app that shows the posts loads them again.

> **The phone can't load apps of others yet.** You can build this template and test its server script, but not see your app in the game. Still to come:
>
> - `bnana-phone-data`, the data resource of the phone, takes the registration of an app with its export `registerApp`. Until then the server console says at the start that the app is not on the phone.
> - `bnana-phone-core`, the phone, loads the module of an app and gives it React and the kit.
>
> The names of the kit are a draft and can change until then. The kit and the contracts come from a commit on GitHub until their next prerelease is on npm.

## Getting started

Requires [Node.js](https://nodejs.org) 26 and [pnpm](https://pnpm.io).

1. Create your repository from this template, or clone it.
2. Make it yours, as described in [Using this template](#using-this-template).
3. Install the dependencies:

   ```sh
   pnpm install
   ```

4. Build the resource:

   ```sh
   pnpm build
   ```

The finished resource is in `build/`. It needs `bnana-phone-data` on the server and doesn't start without it. If that one stops later, the app registers again when it is back.

## Using this template

A few files still point to this template. Change them for your app:

| File                           | What to change                                                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `resource.toml`                | `name`, `author` and `description` of your resource; set `version` to `0.0.0`, later releases set it                        |
| `package.json`                 | `name`, `description`, `license` and `repository.url`; set `version` to `0.0.0`                                             |
| `.changeset/config.json`       | `repo` in the `changelog` entry, as `owner/repository`, so changelog links work                                             |
| `src/server/register/index.ts` | `id`, `name`, `icon`, `color`, the texts for the App Store and `handles`. No other app on the server may have the same `id` |
| `src/**/*`                     | The `bnana-phone-app-template` prefix of the events, in the scripts and in `types/`                                         |
| `tests/lua/`                   | What the tests expect of your app                                                                                           |
| `LICENSE`                      | Keep its notice, and add your own next to it                                                                                |
| `README.md`, `AGENTS.md`       | What they say about the template                                                                                            |

Delete what is left of the template's own releases:

- The `.md` files in `.changeset/`, except its `README.md`. They name the template's package, so your releases would fail once yours has another name.
- `CHANGELOG.md`, if there is one, so your changelog starts with your first release.

For releases, let GitHub Actions open pull requests: in your repository, go to **Settings → Actions → General** and turn on **Allow GitHub Actions to create and approve pull requests**.

## Layout

| Path                | Contents                                              | Output                         |
| ------------------- | ----------------------------------------------------- | ------------------------------ |
| `src/ui/`           | The app (React)                                       | `dist/ui/app.js` and `app.css` |
| `src/client/`       | Client script, entry `main.ts`                        | `dist/client.lua`              |
| `src/server/`       | Server script, entry `main.ts`                        | `dist/server.lua`              |
| `src/shared/types/` | Types that all of them use                            |                                |
| `tests/lua/`        | Tests of the compiled server script, with a fake game |                                |
| `resource.toml`     | Resource manifest                                     | Copied to `build/`             |
| `stream/`           | Streamed assets, optional                             | Copied to `build/`             |
| `scripts/`          | Build helpers that clean `dist/` and pack `build/`    |                                |

### The app

- `main.ts` exports the app, with the screen it starts with, `posts.tsx`, and the others by name, here `new-post.tsx`. `useNavigate` opens them. `call-client.ts` calls the client script, with the types of its callbacks.
- React and the kit are not in `app.js`. It has no imports either, as the page of the phone can't resolve them: when it is loaded, it takes both from the phone. With two copies of React, hooks fail. So React is not a dependency here, only its types are, and you can't use a library that brings a React of its own.
- A photo is a URL, or a reference such as `photo:<uuid>` to one that the phone keeps. Save that text as it is, and show it with `Picture`: an `<img>` can't show a reference.
- The styles are in a CSS module, so they only apply inside the app.
- The screens of an app are gone while another app is open, and so is what they keep in `useState`.
- The app has no page, so `SendNUIMessage` of its client script doesn't reach it. That one calls `exports['bnana-phone-core'].sendToApp(name, data)` instead, and the screen gets it with `useResourceNews(name, handler)`. News that comes while the screen isn't shown is lost, so `posts.tsx` also loads the posts when it opens.
- It runs in the page of the phone. An endless loop in it freezes the phone.

### Registering the app

`src/server/register/index.ts` tells `bnana-phone-data` what the phone has to know before it loads the app. It does so when the resource starts, and again when `bnana-phone-data` does, as that one has forgotten its apps then. The fields are described in `CustomApp` of `@bnana-phone/contracts`.

- `module` and `styles` are the built files. An app without any styles has no `app.css`, so leave `styles` out then.
- `kit` is the version of the kit's interface, not of its package.
- `handles` names the screen that opens when another app asks for an action. Here `photo.share` opens `NewPost`, which gets the photo from `useActionInput('photo.share')` and returns to the other app with `finish()`. The name has to be one of `screens` in `src/ui/main.ts`; nothing checks that.

If `bnana-phone-data` is too old to take apps, the console of the server says so, and the rest of the resource goes on. If it refuses the app, for example because of its `id`, it prints the reason itself.

### The scripts

Each script folder is a separate TypeScript project with only its own side's types. Its `main.ts` only starts the features. A feature is a folder, such as `posts/` or `register/`, whose `index.ts` exports `start<Feature>()`.

The scripts run as Lua, not JavaScript: use the AmericasM API and the language features TypeScriptToLua supports, not Node.js or browser APIs. See TypeScriptToLua's [caveats](https://typescripttolua.github.io/docs/caveats).

A client can send anything. So the server checks every argument of a net event, and takes the player from `source`, never from the arguments. In the example, `posts/image.ts` lets only a reference or an `https` URL through as a photo.

There is no shared script, as the example doesn't need one. To add one, take `tsconfig.shared.json` and the `shared` scripts of `package.json` from [americasm-tstl-template](https://github.com/fynnhaupt/americasm-tstl-template), and list `dist/shared.lua` in `resource.toml`.

### The manifest

`resource.toml` has no `page`, but two entries under `[nui]`:

- `files` lists the built app, so that players download it.
- `callback_strict_mode = false` lets the page of the phone call the NUI callbacks of your resource. So can the page of every other resource. Strict mode is on by default, and then only a page of your own resource can. The manifest docs don't list this setting.

The rest of the format is described in the [manifest docs](https://americasm.tech/docs#manifest).

## Types

Types come from the [AmericasM SDK](https://github.com/fynnhaupt/americasm-sdk): [`@americasm-sdk/tstl-types`](https://www.npmjs.com/package/@americasm-sdk/tstl-types) for the scripts and [`@americasm-sdk/ts-types`](https://www.npmjs.com/package/@americasm-sdk/ts-types) for the app. Those of the kit come from `@bnana-phone/kit` in the [Bnana Phone SDK](https://github.com/fynnhaupt/bnana-phone-sdk), which also has the Vite plugin that builds the app, and those of `registerApp` and `sendToApp` from `@bnana-phone/contracts` there.

Declare your own events and callbacks once, on the side that handles them:

| File                                  | Declare here                                  | Interface                | Seen by             |
| ------------------------------------- | --------------------------------------------- | ------------------------ | ------------------- |
| `src/client/types/nui-callbacks.d.ts` | NUI callbacks that the app calls              | `AmericasmNuiCallbacks`  | Client, app         |
| `src/client/types/events.d.ts`        | Events that client scripts handle             | `AmericasmClientEvents`  | Client              |
| `src/client/types/exports.d.ts`       | Exports of other resources that you call      | `AmericasmClientExports` | Client              |
| `src/server/types/events.d.ts`        | Events that server scripts handle             | `AmericasmServerEvents`  | Server              |
| `src/server/types/exports.d.ts`       | Exports of other resources that you call      | `AmericasmServerExports` | Server              |
| `src/shared/types/`                   | Types of your own that these declarations use |                          | Client, server, app |

Other resources use the same event names, so prefix yours with the name of your resource. NUI callbacks need no prefix, as the phone calls them at your resource only.

Write `this: void` first in each function of the scripts, so TypeScriptToLua calls it with `.` and not `:`.

## Development

Run these from the root:

| Command           | What it does                                                             |
| ----------------- | ------------------------------------------------------------------------ |
| `pnpm dev`        | Rebuild the app and the Lua bundles into `dist/` whenever a file changes |
| `pnpm build`      | Clean `dist/`, build everything, and pack the resource into `build/`     |
| `pnpm test`       | Run the tests once; `pnpm test:watch` runs them again with each change   |
| `pnpm type-check` | Check the types of the build helpers and the tests                       |
| `pnpm lint`       | Lint with ESLint                                                         |
| `pnpm lint:fix`   | Lint and fix with ESLint                                                 |
| `pnpm format`     | Check formatting with Prettier                                           |
| `pnpm format:fix` | Fix formatting with Prettier                                             |

To build one part only, run `pnpm build:ui`, `pnpm build:client` or `pnpm build:server`. `pnpm build:ui` also checks that `app.js` has no imports and takes React and the kit from the phone, and looks for a React that a library brought along.

Type errors are reported by TypeScriptToLua when it compiles the scripts, and by Vite when it builds the app. `pnpm type-check` covers the rest.

The tests run the compiled server script in Lua 5.4. `tests/lua/game.lua` stands in for the game and for `bnana-phone-data`, and has only the functions the script uses: when you use another one, the test fails with its name, so add it there. The app and the client script have no tests.

A pre-commit hook runs ESLint and Prettier on staged files.

## Releases

Releases are made with [Changesets](https://github.com/changesets/changesets):

1. With each change, run `pnpm changeset`, pick the bump and describe the change. Commit the file it adds to `.changeset/`.
2. When it lands on `main`, the Deploy workflow opens a "Version Packages" pull request that raises the version in `package.json` and `resource.toml` and writes `CHANGELOG.md`.
3. When you merge that pull request, the workflow lints, tests, builds, tags `v<version>` and attaches the packed resource to the GitHub release as `<name>.zip`.

## License

[MIT](LICENSE)
