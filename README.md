This is a [Next.js](https://nextjs.org) App Router project with a fully static, filesystem-driven photography portfolio.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) and visit `/photography`.

## Filesystem Album Structure

Create album folders under:

```text
public/content/photography/
```

Example:

```text
public/
	content/
		photography/
			iceland-roadtrip/
				metadata.json
				cover.jpg
				image01.jpg
				image02.jpg
			tokyo-night/
				metadata.json
				cover.jpg
				image01.jpg
```

Each folder is discovered automatically at build time and generates:

- `/photography`
- `/photography/[slug]`

No CMS, no database, no API routes.

## metadata.json format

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

The slug field is optional. If omitted, the folder name is used as the route slug.
The password field is optional. When present, the album can be accessed through the protected page with password input.
Localized `bg` values are optional. If missing, `en` values are used on `/bg` pages.

If metadata is missing or partial, sensible fallbacks are used.

## Protected Albums

- Localized pages:
	- `/en/protected-photography`
	- `/bg/protected-photography`
- Legacy redirect:
	- `/protected-photography` redirects to `/en/protected-photography`
- Entering a matching album password reveals images from albums that use that password.

## Build

Running `pnpm build` statically generates all discovered album pages.

## Notes

- Data layer lives in `lib/photography.ts`
- Shared types live in `types/photography.ts`
- Reusable UI components are in `components/photography/`
