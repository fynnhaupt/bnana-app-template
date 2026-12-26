import { Button, Picture, Screen, useNavigate } from '@bnana-phone/kit';
import { useEffect, useState } from 'react';
import { callClient } from './call-client.ts';
import styles from './posts.module.css';

/** What everybody has posted. */
export function Posts() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [hasProblem, setHasProblem] = useState(false);

  // Nothing tells the app about new posts, so it asks each time the screen is shown, also after `NewPost`.
  useEffect(() => {
    let isShown = true;

    async function load() {
      const answer = await callClient('getPosts').catch(() => undefined);
      if (!isShown) return;

      if (answer?.isDone === true) setPosts(answer.posts ?? []);
      else setHasProblem(true);
    }

    void load();
    return () => {
      isShown = false;
    };
  }, []);

  return (
    <Screen title="Posts">
      <Button onClick={() => navigate.open('NewPost')}>New post</Button>
      {hasProblem && <p>The posts could not be loaded.</p>}
      {posts.map(({ id, author, image }) => (
        <figure key={id} className={styles.post}>
          <Picture image={image} alt="" />
          <figcaption className={styles.author}>{author}</figcaption>
        </figure>
      ))}
    </Screen>
  );
}
