// What the app, the client and the server tell each other about posts. Every tsconfig but the one for
// Node includes this folder. It has only types, so there is no shared script.

/** A photo that a player has posted. */
interface Post {
  id: number;
  author: string;
  /** As the phone gave it: a URL, or a reference `photo:<uuid>`, which only `Picture` of the kit can show. */
  image: string;
}

/** What the server answers to every request, and the client passes on to the app. */
interface PostsAnswer {
  /** `false` when the server refused the request or didn't answer in time. */
  isDone: boolean;
  /**
   * The latest posts, the newest first. Missing when there are none: an empty table in Lua is no list,
   * and could reach the app as `{}`.
   */
  posts?: Post[];
}
