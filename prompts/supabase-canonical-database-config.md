# Canonical Supabase Database Configuration

This is the sole authoritative Supabase connection configuration prompt for the Event Ticket Booking System.

## 1. Canonical Connection Details

Use the Supabase Shared / Session Pooler connection (IPv4-compatible):

- **Host:** `aws-0-ap-southeast-2.pooler.supabase.com`
- **Port:** `5432`
- **Database:** `postgres`
- **Username:** `postgres.bqvwtzaozfbowffmekoc`

Connection string template:

```text
postgresql://postgres.bqvwtzaozfbowffmekoc:[YOUR-DATABASE-PASSWORD]@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres?uselibpqcompat=true&sslmode=require
```

### Security Requirements
- Obtain the database password exclusively from the local `.env` file (`DATABASE_URL` / `DATABASE_URL_TEST`).
- Never hardcode credentials in source code, documentation, prompts, or Git.
- Percent-encode special characters in passwords when constructing URIs (e.g., `@` → `%40`).
- Never print or expose credentials in terminal output.
- Ensure `.env` remains Git-ignored and untracked.
- Do not replace a rotated password with an older credential.

## 2. Optional Supabase Agent Skills

The following installation command is optional and the project does not depend on it:

```bash
npx skills add supabase/agent-skills
```
