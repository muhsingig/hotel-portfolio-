# Next Door

A portfolio for an influencer marketing specialist, built as a small neighbourhood over one evening. Every window is a person, and light passes between people who share something.

Everything in it is a sample until you replace it. Anything still invented carries a small "Sample" tag.

## Seeing it on your computer

You need [Node.js](https://nodejs.org) 22 or newer. Open a terminal in this folder and type:

```
npm install
npm run dev
```

Then open the address it shows. The page updates when you save a file.

## Changing the words and numbers

Everything is in one file: **`src/content/site.ts`**. Change the text between the quote marks and save. Notes at the top of the file explain the rest. Three things to remember:

- Your name, email and links are at the top. Leave WhatsApp empty to hide it.
- Never type a percentage or a cost per view. Give the two figures and the site does the sum and shows its working.
- `sample: true` shows the "Sample" tag. Change it to `false` when an item is real.

## Adding a real campaign

1. Answer the questions in `CONTENT-CHECKLIST.md`.
2. In `src/content/site.ts`, replace one of the six sample campaigns. Its `slug` becomes the web address, so use small letters and dashes: `my-campaign`.
3. Put the videos in `public/campaigns/my-campaign/` as `01.mp4`, `02.mp4` and so on, with a still (`01.jpg`) and captions (`01.vtt`) next to each. They are picked up automatically.
4. Keep `npm run dev` open, and in a second terminal run `npm run stills` to take new pictures of the street, for link previews and for browsers without 3D.

There are six buildings, given out in order. A seventh campaign works too, and borrows a building in the same order.

**Confidential work:** set `confidential: true`. The client's name, the creators, the videos and the exact figures are then removed while the site is being built, so they cannot be found in the page's code. The file `site.ts` itself still contains them, so keep your project folder private.

**Creators:** add them to the `creators` list, public information only. Their own video can go in `public/creators/<their-slug>/film.mp4`.

**Portrait:** replace `public/portrait.jpg`.

**The casting call:** the creators in it are invented on purpose, so nobody real is ever turned down in public. Their pictures are in `public/casting/`, one per `id` in `site.ts`. Without a picture, the first letter of the name is shown.

## Putting it online

1. In `src/content/site.ts`, set `url` to your real address. Link previews need it.
2. Type `npm run build`. The finished site appears in the folder `dist`.
3. Put the contents of `dist` on any static host. With Netlify, Cloudflare Pages or Vercel, you can connect this project instead and give them the build command `npm run build` and the output folder `dist`.

Look at the finished site first with `npm run preview`.

## Checks

| Command | What it checks |
|---|---|
| `npm run typecheck` | The content file has everything it needs |
| `npm run lint` | Code style |
| `npm test` | The spread of light, the sums, and that confidential work stays confidential |
| `npm run test:browser` | The real site in a browser, on phone and desktop. Run `npm run build` first |
| `npm run speed -- desktop / /quick` | Lighthouse scores for the pages you name (`phone` or `desktop`). Run `npm run build` first, and close other programs: a busy computer lowers the speed score |

## Where things are

| Folder | What is in it |
|---|---|
| `src/content` | Words and numbers |
| `src/pages` | How each page is put together |
| `src/styles` | Colours, type and layout |
| `src/scene` | The 3D street |
| `src/spread` | How light passes from window to window |
| `src/ui` | The bells, the casting call, films and sound |
| `public` | Films, pictures and fonts |
| `scripts` | Tools: sample films, pictures of the street, screenshots |

`PLAN.md` records the decisions and why they were made.
