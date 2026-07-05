# Supabase Database Architecture

This backend uses Supabase Auth for identity and PostgreSQL tables in `public` for application data. Authorization data is stored in database tables and helper functions, not in user-editable metadata.

## Core Relationships

- `auth.users` -> `profiles`: every authenticated user has one profile with the same UUID.
- `profiles` -> `user_roles`: users can have active roles such as `admin`, `student`, or `candidate`.
- `profiles` -> `student_verifications`: students must be verified before voting or applying as candidates.
- `profiles` -> `admin_profiles`: optional admin-specific account metadata.
- `elections` -> `positions`: each election owns its offices.
- `elections` + `positions` + `profiles` -> `candidates`: a candidate is a user contesting one position in one election.
- `elections` + `positions` + `candidates` + `profiles` -> `votes`: a vote belongs to a voter, candidate, position, and election.
- `elections` -> `result_snapshots` -> `result_candidate_totals`: prepared result aggregation tables.
- Most important actions write to `audit_logs`.

## Tables

- `profiles`: public application profile linked to `auth.users`.
- `user_roles`: role assignment and revocation history.
- `admin_profiles`: admin-only metadata and permission extension point.
- `student_verifications`: eligibility records, student numbers, documents, and verification status.
- `elections`: election lifecycle, voting period, rules, and publishing state.
- `election_timeline_events`: flexible schedule items for nomination, campaign, voting, and results events.
- `positions`: offices such as President, Vice President, Secretary, Treasurer.
- `candidates`: candidate account, manifesto, image path, approval state, and contested position.
- `votes`: immutable vote ledger.
- `result_snapshots`: generated result runs for publication and recount support.
- `result_candidate_totals`: per-candidate result totals for each snapshot.
- `audit_logs`: important admin, election, candidate, and voting activity.
- `system_settings`: global settings.
- `election_settings`: per-election overrides.
- `analytics_events`: future analytics and AI-safe event stream.

## Duplicate Vote Prevention

The secure rule is enforced by the database:

```sql
unique (voter_id, election_id, position_id)
```

This means a voter can cast only one vote for each position in a given election, even if two requests arrive at the same time. The RLS policy and `private.can_cast_vote()` function validate eligibility, active election window, approved candidate, and verified student status before insert. The unique constraint remains the final protection against race conditions.

Votes are also immutable through a trigger that rejects updates and deletes.

## RLS Strategy

- Enable RLS on every public table.
- Grant only the table operations needed by `authenticated`.
- Use policies with `to authenticated`.
- Use `(select auth.uid())` and `(select private.current_user_is_admin())` for better RLS performance.
- Keep security-definer helper functions in the non-exposed `private` schema.
- Do not use `raw_user_meta_data` for authorization decisions.
- Store durable roles in `user_roles`; optionally mirror the primary role into Auth `app_metadata` for frontend convenience.
- Admin-only mutations should use admin policies or server-side workflows with the service role key kept outside the browser.

## Result Strategy

Use `votes` as the source ledger. Generate `result_snapshots` and `result_candidate_totals` from the ledger when admins request a tally, when voting closes, or on a scheduled job. Publish only snapshots, not raw vote rows.

## Storage Buckets

- `avatars`: user profile photos.
- `candidate-images`: candidate campaign/profile images.
- `verification-documents`: private student verification documents.
- `manifesto-files`: optional PDF manifesto uploads.
- `election-assets`: banners, guidelines, and election media.
- `audit-exports`: admin-only exports and reports.

Keep verification and audit buckets private. Candidate images can be public or signed-url based depending on the school policy.

