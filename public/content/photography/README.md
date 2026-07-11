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
  "title": "Iceland Roadtrip",
  "description": "Driving around Iceland during winter.",
  "date": "2025-02-18",
  "location": "Iceland",
  "camera": "Sony A7 IV",
  "lens": "24-70 GM II",
  "thumbnail": "cover.jpg",
  "password": "secret123",
  "tags": ["Landscape", "Snow", "Travel"]
}
```

Field notes:

- title: Album display title.
- description: Short album description text.
- date: ISO date string (YYYY-MM-DD).
- location: Where photos were captured.
- camera: Camera body used.
- lens: Lens used.
- thumbnail: File name of cover image inside the same album folder.
- password: Optional string. If present, album images are shown only after entering this password.
- tags: Array of labels.
- slug: Optional. If omitted, the album folder name is used as the route slug.
