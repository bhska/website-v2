---
status: accepted, implemented in phase 2
---

# CMS media stays on Cloudflare R2, not Vercel Blob

Uploads go to the existing R2 bucket behind `bucket.bhsk.dev` through Payload's S3 storage adapter, even though Vercel Blob would keep everything in Vercel. On Hobby, Blob gives 1 GB and locks the store for 30 days when a quota is exceeded. R2 has 10 GB free and no egress fees, and the 128 existing image URLs keep working unchanged.

## Consequences

- Uploads are stored under `cms/` in the bucket and linked as `https://bucket.bhsk.dev/cms/<file>`, straight from the public bucket and not through the app. Existing images at the bucket root are untouched.
- A server upload passes through a Vercel function, which caps the request body at about 4.5 MB. Larger files need Payload's client uploads and a CORS rule on the bucket.
