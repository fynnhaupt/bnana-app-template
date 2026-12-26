// What the phone gives an app for a photo: a URL, or a reference `photo:<uuid>` to one that it keeps.

const MAX_LENGTH = 2048;

// Lua patterns: `%x` is a hexadecimal digit, `%w` a letter or digit, `%p` punctuation.
const UUID = [8, 4, 4, 4, 12].map((digits) => '%x'.repeat(digits)).join('%-');
const REFERENCE = `^photo:${UUID}$`;
const URL = '^https://[%w%p]+$';

/**
 * Whether it can be a photo. That the photo exists, only the phone knows. A real app should also check
 * that a URL is from a place it trusts, as the phones of all players load it.
 */
export function isImage(this: void, value: unknown): value is string {
  if (typeof value !== 'string' || value.length > MAX_LENGTH) return false;
  return (
    string.match(value, REFERENCE)[0] !== undefined || string.match(value, URL)[0] !== undefined
  );
}
