---
status: accepted, implemented in phase 2
---

# CMS media stays on Cloudflare R2, not Vercel Blob

Uploads go to the existing R2 bucket behind `bucket.bhsk.dev` through Payload's S3 storage adapter, even though Vercel Blob would keep everything in Vercel. On Hobby, Blob gives 1 GB and locks the store for 30 days when a quota is exceeded. R2 has 10 GB free and no egress fees, and the 128 existing image URLs keep working unchanged.

## Consequences

- Media is stored under `cms/` in the bucket and linked as `https://bucket.bhsk.dev/cms/<name>`, straight from the public bucket and not through the app. Images already at the bucket root are untouched.
- Media is sent to the bucket through a Vercel function, which caps the request body at about 4.5 MB, so larger images are rejected. Payload's direct-to-bucket transfers (`clientUploads: true` on the S3 adapter, with a CORS rule on the bucket allowing PUT from the site) would lift that, but they are not enabled: the R2 API token in use cannot set bucket CORS. Enable them after adding the CORS rule in the Cloudflare dashboard.
