# Restore the database from a backup

`.github/workflows/backup-db.yml` writes a `pg_dump -Fc` archive of the Neon database to the R2 bucket every day at 02:00 WIB, **encrypted with [age](https://age-encryption.org)**, as `backups/db/neon-YYYY-MM-DDTHHMMZ.dump.age`. Backups older than 30 days are deleted.

The bucket is also served publicly at `bucket.bhsk.dev`, which is why the dump is encrypted before it is uploaded: the public recipient key is in the workflow, and only the private key can open a backup.

**The private key is the only way to read a backup.** It lives at `~/.config/bhsk-backup/age-key.txt` on the owner's laptop. Also keep a copy in a password manager: if the key is lost, every backup is lost with it. Never commit it or put it in GitHub secrets.

The media files themselves are not in the dump: they live in the bucket under `cms/` (see "Media after a restore").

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
   aws s3 cp --endpoint-url "$ENDPOINT" "s3://$BUCKET/backups/db/neon-<stamp>.dump.age" ./restore.dump.age
   ```

   Decrypt it with the private key (install `age` with `brew install age`):

   ```sh
   age -d -i ~/.config/bhsk-backup/age-key.txt -o restore.dump restore.dump.age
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

## Media after a restore

A dump holds the media records, not the files. Restoring an older dump can bring back media records whose files were deleted from `cms/` after that snapshot (the admin removes the file when a media record is deleted). After a restore:

1. List the files: `aws s3 ls --endpoint-url "$ENDPOINT" "s3://$BUCKET/cms/" --recursive`.
2. List the restored records: `psql "<restore-branch-direct-url>" -Atc 'select filename from media order by filename'`.
3. For each filename in step 2 that is missing from step 1, open that record in the admin and upload the file again, or delete the record. Pages show a muted placeholder tile for a missing image meanwhile.

The reverse (files that no media record points at) is harmless.

## Clean up

When the restore is checked, delete the decrypted dump and the downloaded copy from your laptop:

```sh
# macOS has no `shred`; its `rm -P` overwrites before deleting. Linux uses `shred -u`.
if command -v shred >/dev/null; then
  shred -u restore.dump restore.dump.age ||
    { echo 'warning: shred failed, deleting without overwrite' >&2; rm -f restore.dump restore.dump.age; }
else
  rm -P restore.dump restore.dump.age ||
    { echo 'warning: rm -P failed, deleting without overwrite' >&2; rm -f restore.dump restore.dump.age; }
fi
```

On an SSD neither overwrite is a guarantee, so the encrypted disk (FileVault) is what really protects a leftover copy.

## Check what the public domain serves

Backups are encrypted, so a public URL does not expose their contents. It is still better that `backups/` cannot be fetched at all, and the check is cheap. Use a real key, not a guessed one:

```sh
aws s3 ls --endpoint-url "$ENDPOINT" "s3://$BUCKET/backups/db/"   # copy a key from here
curl -s -o /dev/null -w '%{http_code}\n' "https://bucket.bhsk.dev/backups/db/neon-<stamp>.dump.age"
```

- `403` or `404`: blocked, as intended.
- `200`: the object is public but encrypted. That is acceptable, since nobody can read it without the private key, but block it anyway when convenient: a Cloudflare WAF custom rule that blocks the domain's requests where the path starts with `/backups/`, or a separate private bucket with its own `S3_*` secrets for the workflow.

## Checking that backups still run

Scheduled workflows are switched off by GitHub after 60 days without repository activity. If the Actions tab shows the "Backup database" workflow as disabled, enable it again, then run it once with "Run workflow".
