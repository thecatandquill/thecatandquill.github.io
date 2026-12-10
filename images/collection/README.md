# Adding pieces to the collection

1. Make a folder for each category inside `images/collection/`, for example:
   - `ornaments/`
   - `jewelry/`
   - `crocheted-christmas-trees/`
   - `cards/`
2. Upload photos into the matching folder (JPG, PNG, WebP, GIF, or AVIF). Square photos look best.
3. The photo's file name becomes its title: `snowy-owl.jpg` shows as "Snowy Owl".
   - The folder name becomes the category: `crocheted-christmas-trees` shows as "Crocheted Christmas Trees".
   - To control the order, start names with numbers: `01-snowy-owl.jpg`, `02-red-cardinal.jpg`. The numbers are hidden on the site.
4. Commit/upload. A GitHub Action rebuilds `collection.json` within a minute or so and the site updates.

## Optional: descriptions and featured pieces

Create `images/collection/details.json`. Use the path inside this folder as the key:

```json
{
  "ornaments/snowy-owl.jpg": {
    "name": "Snowy Owl",
    "note": "Hand-painted wood, about 3 inches tall.",
    "featured": true
  }
}
```

Every field is optional. Featured pieces appear first and get a "Featured" tag and filter.
