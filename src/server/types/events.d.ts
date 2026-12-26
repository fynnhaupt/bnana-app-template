// The events this resource handles in `src/server`. Only server scripts handle them, so only the
// server's tsconfig includes this file. With an event declared, `AddEventHandler` types its
// handler's arguments. `AmericasmDefineEvents` reports a handler without `this: void`.
//
// The types say what our own client sends. Another one can send anything, so check every argument.
interface AmericasmServerEvents extends AmericasmDefineEvents<{
  /** From a client: asks for the latest posts. Handled in `src/server/posts/index.ts`. */
  'bnana-phone-app-template:getPosts': (this: void, requestId: number) => void;

  /** From a client: posts a photo. Handled in `src/server/posts/index.ts`. */
  'bnana-phone-app-template:post': (this: void, requestId: number, image: string) => void;
}> {}
