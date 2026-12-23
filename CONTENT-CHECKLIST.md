# Content checklist

Copy the questions below for each real campaign. Short, plain answers are best. If you do not know a number, leave it out. The site never fills a gap for you.

## Before anything else: permission

- [ ] Has the brand agreed that you may show this campaign in public? Who said yes, and when?
- [ ] If not, is it fine as a confidential campaign (no name, no creators, no videos, results as ranges)?
- [ ] For every creator you want to show: do you have written permission to show **their video** on your website?
- [ ] And separately, permission to show **their name, city and public numbers**?
- [ ] Does the music in each video allow use on a website? If you are not sure, use a version without music.
- [ ] Are any children, patients, customers or passers-by recognisable? If so, do you have their permission too?
- [ ] Was it clearly marked as an ad when it ran? It should be marked here too.
- [ ] For a confidential campaign: read your descriptions of the creators next to the creators list. Could someone match them? If so, make them vaguer.

## The basics

1. Campaign name, brand, year and field.
2. Exact start and end dates.
3. Which cities or audience?
4. Your job on it, in one line. Lead, part of a team, or one task? Say which.
5. How many creators in total? How many videos?
6. The one result you want people to remember.

## The story, floor by floor

- **Ground, the brief:** What did the client ask for? What was the real problem underneath?
- **First, the audience:** Who were you trying to reach? Who did they already trust? How do you know?
- **Second, the casting:** Which two or three creators, and why each? What kind of creator did you decide against, and why? (Describe the kind. Do not name anyone.)
- **Third, the idea:** The idea in one or two sentences. The brief, in three to five lines. What did you leave to the creators?
- **Fourth, the content:** Two or three vertical videos, plus one line describing each picture for people who cannot see it.
- **Fifth, the results:** see below.
- **Rooftop:** What did you do yourself? What would you do differently?

## The numbers

For each one, write the figure, where it came from, the dates it covers, and whether it is organic, paid or both.

| Number | Notes |
|---|---|
| Views | Split into organic and paid |
| Number of videos | The site works out average views from this |
| Reach | Say if it was added up per creator, since people who follow two creators count twice |
| Likes, comments, saves, shares | Organic only. The site works out the engagement rate |
| Total spend | Creator fees plus ads. The site works out cost per view. Skip it if only one creator was paid, because it would reveal their fee |
| Clicks | Which links are counted? |
| Sales, bookings, sign-ups | Codes only, links only, or everything? |
| The same number before the campaign | If you have it. This is the most convincing one |

- [ ] What else was running at the same time that could explain part of the result?
- [ ] Is the client happy with these exact figures being public?

## Week by week

For each week or stage: what happened, who posted, and roughly how far along it felt, from 0 to 100. This drives "Play the campaign".

## For each creator

Public information only: name, niche, languages, city, followers, average views (last six posts at least a week old, without pinned or boosted ones), and one sentence on what they do better than anyone. **Never** fees, phone numbers, private emails or contract terms.

## About you

- [ ] Name, title, city, email, WhatsApp (optional), LinkedIn, Instagram
- [ ] A portrait, upright, at least 1200 by 1500 pixels
- [ ] Your real career, with dates
- [ ] Where you can work, when you can start, languages, and the size of team you have led
- [ ] How you charge, and how a project starts. Brand managers look for a starting price. Add one if you are happy to show it
- [ ] Industries and the tools you really use
- [ ] The website address

## Files

| What | Where | Notes |
|---|---|---|
| Campaign videos | `public/campaigns/<campaign>/01.mp4` | Upright 9:16, under 30 seconds, under 4 MB |
| Still for each video | `public/campaigns/<campaign>/01.jpg` | Same name as the video |
| Captions | `public/campaigns/<campaign>/01.vtt` | Every phone editor can export these |
| A creator's own video | `public/creators/<creator>/film.mp4` | Optional, used first if it exists |
| Portrait | `public/portrait.jpg` | |

When an item is real, change `sample: true` to `sample: false` in `src/content/site.ts` and its tag disappears.
