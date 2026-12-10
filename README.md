# Cat and Quill Crafts website

Files: `index.html` (the page), `shows.json` (craft show schedule), `images/hero/` (rotating banner photos), `images/collection/` (gallery photos), `images/logo.png` (your logo).

## Updating the show schedule
Open `shows.json` and add or edit entries. Dates are `YYYY-MM-DD`. Only `name` and `start` are required.

```json
{
  "name": "Round Top Craft Fair",
  "start": "2027-03-12",
  "end": "2027-03-14",
  "venue": "Fairgrounds",
  "city": "Round Top, TX",
  "booth": "Booth 42",
  "hours": "10am–5pm",
  "url": "https://example.com"
}
```
- `end` is optional (leave it out for a one-day show), as are `venue`, `city`, `booth`, `hours`, and `url`.
- Shows are sorted by date, and past shows hide themselves automatically after their last day. Delete old entries whenever you like.
- Keep a comma between entries and none after the last one.

## Updating the collection
See `images/collection/README.md`.

## Updating the home page banner
See `images/hero/README.md`. The same GitHub Action rebuilds `hero.json` when you add photos.
