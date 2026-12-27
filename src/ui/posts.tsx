import { Button, Picture, Screen, useNavigate, useResourceNews } from '@bnana-phone/kit';
import { useEffect, useState } from 'react';
import { callClient } from './call-client.ts';
import styles from './posts.module.css';

/** What everybody has posted. */
export function Posts() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [hasProblem, setHasProblem] = useState(false);

  // News from our client script: somebody has posted.
  const [newsCount, setNewsCount] = useState(0);
  useResourceNews('posted', () => setNewsCount((count) => count + 1));

  // Asks with each news, and each time the screen is shown, also after `NewPost`: news that came while it
  // wasn't there is lost.
  useEffect(() => {
    // An answer doesn't count any more when the screen is gone or asks again.
    let isCurrent = true;

    async function load() {
      const answer = await callClient('getPosts').catch(() => undefined);
      if (!isCurrent) return;

      const isDone = answer?.isDone === true;
      if (isDone) setPosts(answer.posts ?? []);
      setHasProblem(!isDone);
    }

    void load();
    return () => {
      isCurrent = false;
    };
  }, [newsCount]);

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
