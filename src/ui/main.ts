import type { BnanaApp } from '@bnana/kit';
import { NewPost } from './new-post.tsx';
import { Posts } from './posts.tsx';

/**
 * What `bnana-core` loads: the app, with the screen it starts with and the others by name. What core
 * has to know before, such as the name of the app, is in `src/server/register/index.ts`.
 */
export default { home: Posts, screens: { NewPost } } satisfies BnanaApp;
