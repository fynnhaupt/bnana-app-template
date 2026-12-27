// The events this resource handles in `src/client`. Only client scripts handle them, so only the
// client's tsconfig includes this file. With an event declared, `AddEventHandler` types its
// handler's arguments. `AmericasmDefineEvents` reports a handler without `this: void`.
interface AmericasmClientEvents extends AmericasmDefineEvents<{
  /**
   * From the server: the answer to the request with this id. Handled in `src/client/posts/index.ts`.
   */
  'bnana-phone-app-template:answer': (this: void, requestId: number, answer: PostsAnswer) => void;

  /** From the server, to everybody: there is a new post. Handled in `src/client/posts/index.ts`. */
  'bnana-phone-app-template:posted': (this: void) => void;
}> {}
