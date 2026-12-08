---
status: accepted (planned for migration phase 2)
---

# CMS media stays on Cloudflare R2, not Vercel Blob

Uploads go to the existing R2 bucket behind `bucket.bhsk.dev` through Payload's S3 storage adapter, even though Vercel Blob would keep everything in Vercel. On Hobby, Blob gives 1 GB and locks the store for 30 days when a quota is exceeded. R2 has 10 GB free and no egress fees, and the 128 existing image URLs keep working unchanged.
