# Next Door: plan

## Idea
The site is a miniature neighbourhood over one evening. Every window is a person. Light is influence and only passes between people who share something. The street starts dark and ends fully lit.

## Decisions
| # | Decision | Why |
|---|---|---|
| 1 | Brief fields were left blank, so the defaults are used (Mumbai, hello@example.com). The name was Alex Rowe until 2026-12-23, when the owner changed it to Uzma. All in `src/content/site.ts`. | Nothing personal is invented or borrowed. |
| 2 | Static multi-page site: every route is pre-rendered HTML. No UI framework. | Text is there before any script, link previews work per campaign, `/quick` cannot load 3D by accident. |
| 3 | One fixed WebGL canvas behind the home page. HTML sections sit on solid paper, brass and wood, never on glass. | Contrast is guaranteed at every hour of the evening. |
| 4 | Case studies are HTML and CSS with pre-rendered stills of the same 3D buildings, no live 3D. | Calm, quick, forwardable. |
| 5 | The same stills are the no-WebGL version, the first paint and the share images. | One look everywhere. |
| 6 | Spread of light = shortest path over a real graph (`src/spread`). A lit window is a pure function of time. | Replay, reverse, scrub and test for free. |
| 7 | Rates (engagement, cost per view) are calculated by code from the raw numbers in the content file. | A rate can never disagree with its own figures. |
| 8 | TypeScript 6.0 rather than 7: the linter does not support 7 yet. | |
| 9a | On a phone the flat is shown closer, and scrolling walks from the sofa to the kitchen. | The whole room at phone width was too small to enjoy. |
| 9b | The first picture shows one lit window; visitors without 3D get the picture with the name lit. | The live street starts dark, so the first picture must match it. |
| 9c | The door only opens for a knock. People who scroll past still get every window and the morning, but the door stays shut. | An outside reviewer felt cheated when it opened by itself. |
| 9d | Contact links sit beside the closed door and in the menu on every screen. | Nobody should have to play along to write an email. |
| 9e | The casting call keeps its creators fictional even after real work goes in. | Real people should not be turned down in public. |
| 9 | Placeholder films are drawn on canvas and encoded to MP4 once, by script. | Real video elements, real captions, no stock. |
| 10 | Live at https://uzma-next-door.vercel.app (Vercel project `uzma-portfolio`), code at github.com/muhsingig/hotel-portfolio-. | The owner asked for it on 2026-12-23. |

## Risks
- Integrated and phone GPUs: capped pixel ratio, adaptive quality, static shadow map, at most three videos.
- Shader compile time on first load: still image underneath until the first good frame.
- Names longer than ten letters: the building grows wider and the camera steps back.

## Checklist
- [x] Words written and reviewed by a brand manager and a creator
- [x] Three hero explorations, one chosen
- [x] Hero
- [x] First building and case study
- [x] Other five buildings, creators, casting call, rules, flat, door
- [x] /quick and its one-page PDF
- [x] Viewed at 390, 768 and 1440
- [x] Review round 1, fixes, review round 2, fixes
- [x] Types, lint, unit, browser, build, Lighthouse
- [x] README, CONTENT-CHECKLIST

## Measured on the finished build
- Unit tests 28 of 28. Browser tests 59 passed, 1 skipped (a Tab-key test, on phone).
- Lighthouse desktop: home 86 to 94, case study 100, /quick 100. Simulated phone: home 74 to 76, case study 100, /quick 100. Accessibility, Best Practices and SEO 100 on all of them.
- Largest paint 0.3 to 1.7 s, layout shift 0, all JavaScript 303 KB gzipped, no console errors.
- Scrolling on the build computer: 16.7 ms a frame at phone and desktop size. Desktop has a few slower frames (worst 167 ms). Not yet tried on a real phone.

## The look (chosen from three full explorations)
A won: a square-on, large-format camera, one hand-painted material for everything, and a facade whose windows spell the name clearly even on a phone. It also had the best jokes. B gave its golden haze, long clouds and soft leaves in front of the lens. C gave its varied shop fronts, round balconies and paving. B and C are kept on the branches `look-b` and `look-c`.
- The door at the end is the hero building's own front door, so the last scene lights the first one.
- Buildings are made in a worker just before they are needed and thrown away when they are far behind.
