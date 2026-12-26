import type { PhoneApp } from '@bnana-phone/kit';
import { NewPost } from './new-post.tsx';
import { Posts } from './posts.tsx';

/**
 * What the phone loads: the app, with the screen it starts with and the others by name. What the phone
 * has to know before, such as the name of the app, is in `src/server/register/index.ts`.
 */
export default { home: Posts, screens: { NewPost } } satisfies PhoneApp;
