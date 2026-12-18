// A profile id: 6 lowercase letters, evenly random (bytes above the last full alphabet round are dropped).
// fillRandom can be passed in (tests).
const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const ID_LENGTH = 6;
const UNBIASED_LIMIT = 256 - (256 % ALPHABET.length);

export function generateProfileId(fillRandom = bytes => crypto.getRandomValues(bytes)) {
  let id = "";
  const bytes = new Uint8Array(ID_LENGTH * 2);
  while (id.length < ID_LENGTH) {
    fillRandom(bytes);
    for (const byte of bytes) {
      if (byte < UNBIASED_LIMIT && id.length < ID_LENGTH) id += ALPHABET[byte % ALPHABET.length];
    }
  }
  return id;
}
