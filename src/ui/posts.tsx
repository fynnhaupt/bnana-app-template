import { Button, Screen, usePhotoPicker } from '@bnana-phone/kit';
import { useEffect, useState } from 'react';
import { callClient } from './call-client.ts';
import styles from './posts.module.css';

/** Choose a photo, post it, and see what everybody has posted. */
export function Posts() {
  const photo = usePhotoPicker();
  const [posts, setPosts] = useState<Post[]>([]);
  const [postedImage, setPostedImage] = useState<string>();
  const [problem, setProblem] = useState<string>();

  // The picker keeps the photo, also after it was posted.
  const image = photo.value?.image;
  const isNew = image !== undefined && image !== postedImage;

  // Nothing tells the app about new posts, so it asks each time the screen is shown.
  useEffect(() => {
    let isShown = true;

    async function load() {
      const answer = await callClient('getPosts').catch(() => undefined);
      if (!isShown) return;

      if (answer?.isDone === true) setPosts(answer.posts ?? []);
      else setProblem('The posts could not be loaded.');
    }

    void load();
    return () => {
      isShown = false;
    };
  }, []);

  async function post(image: string) {
    setProblem(undefined);
    // At once, which also takes the button away, so that a second click doesn't post it twice.
    setPostedImage(image);

    const answer = await callClient('post', { image }).catch(() => undefined);
    if (answer?.isDone === true) {
      setPosts(answer.posts ?? []);
    } else {
      setPostedImage(undefined);
      setProblem('The photo was not posted. Try again.');
    }
  }

  return (
    <Screen title="Posts">
      <Button onClick={photo.open}>Choose photo</Button>
      {isNew && (
        <>
          <img className={styles.photo} src={image} alt="The chosen photo" />
          <Button onClick={() => void post(image)}>Post</Button>
        </>
      )}
      {problem !== undefined && <p>{problem}</p>}
      {posts.map(({ id, author, image }) => (
        <figure key={id}>
          <img className={styles.photo} src={image} alt="" />
          <figcaption>{author}</figcaption>
        </figure>
      ))}
    </Screen>
  );
}
