const { customAlphabet } = require("nanoid");

const LETTERS = "ABCDEFGHJKMNPQRTUVWXYZ";
const NUMBERS = "2346789";

const randomLetters = customAlphabet(LETTERS, 2);
const randomNumbers = customAlphabet(NUMBERS, 2);

function generateUserId() {
  return `${randomLetters()}-${randomNumbers()}-${randomLetters()}`;
}

module.exports = { generateUserId };