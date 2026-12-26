import {
  Button,
  Picture,
  Screen,
  useActionInput,
  useNavigate,
  usePhotoPicker
} from '@bnana-phone/kit';
import { useEffect, useRef, useState } from 'react';
import { callClient } from './call-client.ts';

/**
 * Choose a photo and post it. Opened from `Posts`, or by another app that shares a photo, as the app is
 * registered with `handles: { 'photo.share': 'NewPost' }`.
 */
export function NewPost() {
  const navigate = useNavigate();
  // `undefined` when it was opened from `Posts`.
  const request = useActionInput('photo.share');
  const photo = usePhotoPicker();
  const [isPosting, setIsPosting] = useState(false);
  const [hasProblem, setHasProblem] = useState(false);

  const isShown = useRef(false);
  useEffect(() => {
    isShown.current = true;
    return () => {
      isShown.current = false;
    };
  }, []);

  // The player can still choose another photo than the shared one.
  const image = photo.value?.image ?? request?.input.image;

  async function post(image: string) {
    // Also takes the button away, so that a second click doesn't post it twice.
    setIsPosting(true);
    setHasProblem(false);

    const answer = await callClient('post', { image }).catch(() => undefined);
    // Who has gone elsewhere meanwhile must not be sent back from there.
    if (!isShown.current) return;

    if (answer?.isDone !== true) {
      setIsPosting(false);
      setHasProblem(true);
    } else if (request !== undefined) {
      // Returns to the app that shared the photo.
      request.finish();
    } else {
      navigate.back();
    }
  }

  return (
    <Screen title="New post" back>
      {image !== undefined && <Picture image={image} alt="The chosen photo" />}
      {!isPosting && <Button onClick={() => photo.open()}>Choose photo</Button>}
      {!isPosting && image !== undefined && <Button onClick={() => void post(image)}>Post</Button>}
      {hasProblem && (
        <p>No answer, or the photo was refused. Look at the posts before you try again.</p>
      )}
    </Screen>
  );
}
