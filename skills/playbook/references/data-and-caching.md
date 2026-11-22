# Data and caching

Rules for storage, caches and test data that prevented real bugs. Entries use `entry-template.md`, newest first.

## Every mutation goes through one transaction helper

- **Found by:** separate load and save calls caused a lost-update race that silently reset a user's crop
- **Detail:** Load, change and save in one `BEGIN IMMEDIATE` transaction (re-entrant per thread). A background worker writes only its own fields. The client sends saves in order through one queue and waits for it before starting dependent work.

## Schema changes are new migration files

- **Detail:** Add a numbered file applied in order and tracked in a `schema_version` table; never edit an applied one. Import legacy data once on startup, then rename the old folder.

## Content-addressed blob store

- **Detail:** Files live at `<2 hex>/<sha256>.<ext>`, referenced from rows. Garbage collection deletes unreferenced blobs but keeps anything younger than 10 minutes, because an upload stores its blob just before its row.

## Bump a pipeline version when the code changes the output

- **Detail:** A cache keyed by inputs does not notice a changed filter or render function. Keep a version constant in the key and bump it with the change, or old items keep stale images. Include optional settings in the key only when they differ from the defaults, so default caches survive.

## Trash before delete

- **Detail:** Deleting sets a `deleted_at`; lists hide trashed items and counts skip them; restore and purge are separate actions; purge old items on startup after a retention period. Deleted parts (pages) are kept as a trashed item so Restore can bring them back. Organisation objects (folders, tags) are deleted directly, and deleting a folder moves its contents up instead of deleting them.

## Moves versus copies

- **Detail:** A real move keeps ids, cached results and previews with the item, and Undo puts it back at its old position. A copy keeps the original as a backup. Choose per feature and say which in the code.

## Tests use synthetic data only

- **Detail:** Letters in tests use made-up names and towns. Never copy names, addresses, amounts or reference numbers from real documents into tests or fixtures, and keep real data folders git-ignored. Window titles in screenshots and tests are fictional too.

## Dedicated state folders

- **Detail:** State files (device lists, host lists, caches) live beside the exe or under `%APPDATA%` and are git-ignored. A release and a debug build use separate state files; a launcher can copy the debug one on first run. An upgrade that keeps the same file and cookie name keeps paired devices.
