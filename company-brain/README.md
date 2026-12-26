# Company Brain

A small demo of a company knowledge base with three rules:

1. It answers only from entries that a named person approved.
2. It shows each role only what that role is cleared to see. Locked entries appear as black bars, and an answer never says which one it held back.
3. It hands the question to a person when the ask goes past an approved limit.

Anyone can add an entry. It stays out of answers until leadership approves it.

## Try it

Open `index.html` in a browser. Ask "What discount can I offer?" as Support, then switch to Sales and ask again. Then ask for 15% off.

## How it works

- `brain.js` holds the rules: clearance, matching, handoff.
- `app.js` draws the page.
- `brain.test.js` checks the rules. Run `node --test`.

This is a front-end demo. Matching is by keyword, no AI model is called, and nothing is saved. The role switch is for show: in a real system the server checks clearance, because everything in a web page is readable by the person using it.

Fernhollow Chairs, its people and its policies are fictional.

## Credits

Concept by Sharun Kanan, with Claude (Anthropic) writing the code. Typeface: Archivo, under the SIL Open Font License.
