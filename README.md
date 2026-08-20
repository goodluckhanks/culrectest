# CULREC Research Ethics Management Platform

Production-oriented Caleb University Research Ethics Committee platform.

## What is included

### Researcher portal
- Student and community researcher registration
- Student matriculation number
- Caleb University email enforcement for students
- Department selection or free-text entry
- Programme and organisation fields
- Ethics application creation and tracking
- Payment reference and receipt upload
- Secure document storage
- Application status timeline
- Certificate access and public certificate verification

### Student governance workflow

`Student -> Payment Verification -> Supervisor -> HoD -> Secretariat -> Reviewer -> Committee -> Certificate`

### Community researcher workflow

`Community Researcher -> Payment Verification -> Secretariat -> Reviewer -> Committee -> Certificate`

### Institutional roles
- Researcher
- Supervisor
- HoD
- Secretariat
- Reviewer
- Committee Member
- Administrator

### Administration
- Application queue
- Payment verification
- Role management
- Academic supervisor/HoD relationships
- Fees
- Audit trail
- Workflow decisions
- Certificate issuance
- Public verification

## Stack

- React 19
- TypeScript
- Vite
- Supabase Auth
- Supabase PostgreSQL
- Supabase Storage
- Supabase Edge Functions
- Vercel

No Floot runtime is required.

## Deploy to GitHub and Vercel

### 1. Create Supabase project

Create a Supabase project and run the SQL files in:

`supabase/migrations/001_initial.sql`

Then configure the private storage bucket:

`culrec-documents`

### 2. Configure environment variables

Copy:

`.env.example` to `.env.local`

Set:

`VITE_SUPABASE_URL`
`VITE_SUPABASE_ANON_KEY`

Never put a Supabase service-role key in Vite client variables.

### 3. Install and test

```bash
npm install
npm run typecheck
npm run build
npm run preview
```

### 4. GitHub

```bash
git init
git add .
git commit -m "Initial CULREC production platform"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY
git push -u origin main
```

### 5. Vercel

Import the GitHub repository into Vercel.

Framework: Vite

Build command:

`npm run build`

Output directory:

`dist`

Add:

`VITE_SUPABASE_URL`
`VITE_SUPABASE_ANON_KEY`

### 6. Supabase Auth

In Supabase Auth URL Configuration, add the Vercel production URL to:

- Site URL
- Redirect URLs

For example:

`https://your-project.vercel.app/**`

## First administrator

For security, the SQL migration does not create a public administrator.

Create your first user through Supabase Auth, then set their role using the protected SQL function or Supabase SQL editor:

```sql
update public.profiles
set role = 'admin'
where email = 'your-authorised-admin-email';
```

Only do this once for the designated administrator.

## Production security

The database uses Row Level Security. Researchers can access their own records. Staff access is controlled through roles. Receipt and research-document storage is private.

The Supabase service role key must only be used inside server-side Edge Functions and must never be exposed in the browser.

## Important institutional configuration

Before live institutional use, configure:

- Official CULREC fee schedule
- Caleb University departments
- Supervisor/HoD relationships
- Official CULREC committee membership
- Certificate numbering format
- Official CULREC email sender
- Approved email templates
- Official logo
- Institutional domain
- Data retention policy
- Privacy notice
- Research ethics terms and conditions

The application is designed so these values can be changed without rewriting the workflow.
