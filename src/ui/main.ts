import type { PhoneApp } from '@bnana-phone/kit';
import { Posts } from './posts.tsx';

/** What the phone loads: the app, with the screen it starts with. */
export default { home: Posts } satisfies PhoneApp;
