# Photography Content Root

Add one folder per album here.

Example:

- iceland-roadtrip/
  - metadata.json
  - cover.jpg
  - image01.jpg

This directory is the source of truth for photography albums.

## metadata.json structure

Each album folder should contain a metadata.json file.

Example:

```json
{
  "title": {
    "en": "Iceland Roadtrip",
    "bg": "Исландско пътешествие"
  },
  "description": {
    "en": "Driving around Iceland during winter.",
    "bg": "Обиколка на Исландия през зимата."
  },
  "date": "2025-02-18",
  "location": {
    "en": "Iceland",
    "bg": "Исландия"
  },
  "camera": {
    "en": "Sony A7 IV",
    "bg": "Sony A7 IV"
  },
  "lens": {
    "en": "24-70 GM II",
    "bg": "24-70 GM II"
  },
  "thumbnail": "cover.jpg",
  "password": "secret123",
  "tags": ["Landscape", "Snow", "Travel"]
}
```

Field notes:

- title: Non-empty string or object `{ en, bg? }`.
- description: Non-empty string or object `{ en, bg? }`.
- date: ISO date string (YYYY-MM-DD).
- location: Non-empty string or object `{ en, bg? }`.
- camera: Non-empty string or object `{ en, bg? }`.
- lens: Non-empty string or object `{ en, bg? }`.
- thumbnail: File name of cover image inside the same album folder.
- password: Optional string. If present, album images are shown only after entering this password.
- tags: Array of labels.
- slug: Optional. If omitted, the album folder name is used as the route slug.
