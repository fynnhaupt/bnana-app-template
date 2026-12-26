// The NUI callbacks this resource registers in `src/client`. The client and the app both include this
// file, so `RegisterNUICallback` and the calls of the app agree: `payload` is what the app sends,
// `reply` what the handler passes to `cb`. The phone calls them at this resource only, so the names
// need no prefix. `AmericasmDefineNuiCallbacks` reports any other key, such as a misspelled `payload`,
// and a `payload` that isn't a table.
interface AmericasmNuiCallbacks extends AmericasmDefineNuiCallbacks<{
  /** Answers with the latest posts. Registered in `src/client/posts/index.ts`. */
  getPosts: {
    reply: PostsAnswer;
  };
  /**
   * Posts a photo, and answers with the latest posts, that one among them. Registered in
   * `src/client/posts/index.ts`.
   */
  post: {
    payload: { image: string };
    reply: PostsAnswer;
  };
}> {}
