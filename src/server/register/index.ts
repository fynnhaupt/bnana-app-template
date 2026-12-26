// Registers the app with the data resource of the phone, which hands it on to the phone. If your server
// runs `bnana-phone-data` under another name, change the name here, in `types/exports.d.ts` and in
// `resource.toml`.

import type { CustomApp } from '@bnana-phone/contracts';

const DATA = 'bnana-phone-data';

/** What the phone has to know before it loads the app. */
const APP: CustomApp = {
  // No other app on the server may have it.
  id: 'posts',
  name: 'Posts',
  // The name of a Lucide icon that the phone has.
  icon: 'newspaper',
  color: 'pink',
  // The version of the kit's interface, not of the package.
  kit: 1,
  module: 'dist/ui/app.js',
  // Leave it out if the app has no styles, as there is no such file then.
  styles: 'dist/ui/app.css',
  // Other apps can share a photo with this one. The name is that of a screen in `src/ui/main.ts`.
  handles: { 'photo.share': 'NewPost' },
  // For the App Store.
  tagline: 'Photos from all over the city',
  about: 'Share your best photos and see what everybody else has posted.',
  maker: 'Bnana Phone'
};

/** The rest of the resource works without the phone, so a problem is only printed. */
function register(this: void): void {
  try {
    // `false` if it is refused, for example because another app has the id. The data resource prints why.
    exports[DATA].registerApp(APP);
  } catch (problem) {
    const reason =
      GetResourceState(DATA) === 'started'
        ? `${DATA} didn't take it. Is it too old for apps of others?`
        : `${DATA} isn't running. The app registers by itself when that starts.`;
    print(
      `${GetCurrentResourceName()}: The app "${APP.name}" is not on the phone: ${reason} (${tostring(problem)})`
    );
  }
}

export function startRegister(this: void): void {
  register();
  // After a restart it has forgotten its apps.
  AddEventHandler('onResourceStart', (resourceName) => {
    if (resourceName === DATA) register();
  });
}
