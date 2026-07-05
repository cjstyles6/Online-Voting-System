# Supabase Database Setup

This project keeps database SQL in two places:

- `schema.sql` is the readable source snapshot of the full database design.
- `migrations/` contains migration files that should be applied in order.

For a brand-new Supabase project, run the initial migration once:

```sql
-- supabase/migrations/20260508190000_initial_schema.sql
```

Do not repeatedly run the full `schema.sql` against the same database. PostgreSQL enum
types, tables, triggers, indexes, and policies are not all safe to recreate without
dropping them first, so repeated full runs can produce errors such as:

```txt
ERROR: 42710: type "app_role" already exists
```

When changing the database after the initial setup, add a new migration file instead
of rerunning the full schema.
