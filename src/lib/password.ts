const LETTERS = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";

/** Easy to read out, without look-alike characters: three groups of letters and numbers. */
export function strongPassword() {
  const from = (set: string) => set[crypto.getRandomValues(new Uint32Array(1))[0]! % set.length];
  // Every group has a letter and a number, so it always meets the rules
  const group = () => from(LETTERS)! + from(LETTERS + DIGITS) + from(LETTERS + DIGITS) + from(DIGITS);
  return [group(), group(), group()].join("-");
}
