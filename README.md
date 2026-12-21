# Navi’s Word Adventures

[Explore Wordwood](https://ashmeet10.github.io/english-language-hub/) — a standalone English Language Hub for primary-school children.

Choose **Mystery Harbour** to solve punctuation puzzles or write and revise a sentence. Tap Navi for a clue, then choose **Still stuck?** for an example. Use Tab and Enter or Space to play with a keyboard; Escape dismisses a clue or joke.

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). Use an HTTP server rather than opening `index.html` directly, because the app uses JavaScript modules. There is no build, installation or API key. GitHub Pages serves the root of `main`.

The sky uses the browser's local clock, not location. Tap Navi on the home page to say hello. The bottom-right button pauses or resumes the harbour animation. The scene stays still during practice and when the device requests reduced motion.

Each activity shuffles its own challenges once per run. Returning home or changing activities pauses a challenge. Continuing discards the current response; refreshing the page clears all runs and drafts. There are no accounts, analytics, storage calls or writing submissions.

## How to add the next trail

1. Create `content/your-trail.js` using [harbour.js](content/harbour.js) as a model. Export a trail with `title`, `mission`, `intro`, `image` (a site-relative path) and `activities`.
2. Give each activity a `title`, `summary`, `art` (a symbol ID from [art.svg](assets/art.svg)), `preview` and a non-empty `challenges` array. Use distinct prompts, not just different pictures or option orders.
3. Each challenge needs `type`, `instruction`, `prompt`, `hint` and `example`. `art` is optional. For `choice`, supply distinct `options`, one matching `answer`, explanatory `success` and `retry` text, and optional spoken `labels` keyed by option. For `writing`, supply `feedback` and a short `checklist`; never supply a model answer to grade against.
4. Import the trail in [trails.js](content/trails.js) and add it to `trails`. No player changes are needed for these response types. Content is trusted, locally authored copy rendered in HTML templates; never insert student input there.

Before publishing, try a wrong answer and a retry, both levels of help, and a draft followed by **Read it back → Keep writing → Read it back**. Check that switching activities preserves the current challenge and that the last challenge offers an explicit new run rather than silently repeating. Try the trail with a keyboard and on a narrow touch screen.

The bundled Fredoka and Nunito fonts are distributed under the SIL Open Font License. See [Fredoka](assets/fonts/Fredoka-LICENSE.txt) and [Nunito](assets/fonts/Nunito-LICENSE.txt).