# Restore the database from a backup

`.github/workflows/backup-db.yml` writes a `pg_dump -Fc` archive of the Neon database to the R2 bucket every day at 02:00 WIB, as `backups/db/neon-YYYY-MM-DDTHHMMZ.dump`. Backups older than 30 days are deleted. The media files themselves are not in the dump: they live in the bucket under `cms/` and are not touched by a restore.

## Restore into a Neon branch

Restore into a new branch first, check it, and only then decide whether to switch the app to it. Never restore over the production branch.

1. In the Neon console, create a branch from `main` (or an empty one), for example `restore-2026-12-11`. Copy its **direct** (unpooled) connection string.
2. Download a dump. With the R2 credentials (the `S3_*` repository secrets) in your shell:

   ```sh
   export AWS_ACCESS_KEY_ID=...        # S3_ACCESS_KEY_ID
   export AWS_SECRET_ACCESS_KEY=...    # S3_SECRET_ACCESS_KEY
   export AWS_DEFAULT_REGION=auto
   export AWS_REQUEST_CHECKSUM_CALCULATION=when_required
   export AWS_RESPONSE_CHECKSUM_VALIDATION=when_required
   ENDPOINT=...                        # S3_ENDPOINT
   BUCKET=...                          # S3_BUCKET

   aws s3 ls --endpoint-url "$ENDPOINT" "s3://$BUCKET/backups/db/"
   aws s3 cp --endpoint-url "$ENDPOINT" "s3://$BUCKET/backups/db/neon-<stamp>.dump" ./restore.dump
   ```

3. Restore with a `pg_restore` whose major version is at least the server's (Neon runs PostgreSQL 17): `brew install postgresql@17`, or `postgresql-client-17` from the PGDG apt repository.

   ```sh
   pg_restore --no-owner --no-privileges --clean --if-exists --exit-on-error \
     --dbname "postgresql://...restore-branch-direct-url..." ./restore.dump
   ```

   On a brand new empty branch `--clean --if-exists` does nothing harmful. If it is the branch you branched from `main`, it replaces the tables with the dump's.

4. Check the data: connect with `psql` and compare row counts of `posts`, `works`, `media` and `users` with what you expect.
5. To use the restored data, point `DATABASE_URL` and `DATABASE_URL_UNPOOLED` in Vercel at the branch (or, in Neon, make the branch the primary one), redeploy, and check `/admin` and the public pages.

A single table or a few can be restored selectively with `pg_restore --list restore.dump` to find them, then `--table=<name>` or `--use-list`.

## Keep backups private

The bucket is also served publicly at `bucket.bhsk.dev`. A database dump holds user records and password hashes, so `backups/` must never be reachable there. After any change to the bucket's domain or rules, check:

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://bucket.bhsk.dev/backups/db/neon-<stamp>.dump
```

Expect `404` or `403`. If it returns `200`, fix it before anything else: add a Cloudflare WAF custom rule that blocks requests to the domain where the path starts with `/backups/`, or move backups to a separate private bucket and change `S3_BUCKET` for the workflow only.

## Checking that backups still run

Scheduled workflows are switched off by GitHub after 60 days without repository activity. If the Actions tab shows the "Backup database" workflow as disabled, enable it again, then run it once with "Run workflow".
