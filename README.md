# Daymark

Daymark is a private to-do list app built with React and Supabase. Sign in, make a list, and keep track of what needs doing. Your lists and tasks are tied to your account, so they stay separate from everyone else's.

## What it does

- Create an account or sign in with an email address and password
- Create, rename, and delete lists
- Add, edit, complete, reopen, and delete tasks
- Filter tasks by all, open, or completed
- Clear completed tasks and see the number of remaining tasks
- Keep data available when you sign in again

## Built with

- React and Vite
- Supabase Auth and Postgres
- Supabase Row Level Security (RLS)
- Vercel

## Run it locally

You will need Node.js 20.19 or later and npm.

```bash
npm install
```

Create a local environment file:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local
```

Add your Supabase project details to `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

Start the app:

```bash
npm run dev
```

Vite will print the local address, usually `http://localhost:5173`.

To check the production build:

```bash
npm run build
npm run preview
```

## Set up Supabase

1. Create a project at [Supabase](https://supabase.com/).
2. In the Supabase dashboard, open **SQL Editor** and create a new query.
3. Copy the contents of `supabase/schema.sql` into the query and run it.
4. Under **Authentication → Providers → Email**, make sure email sign-in is enabled.
5. In **Project Settings → API**, copy the Project URL and Publishable key into `.env.local`.

For a simpler sign-up flow during a demo, you can turn off email confirmation in the Supabase authentication settings. If you leave it on, make sure the Site URL and allowed redirect URLs are set to your deployed address.

The database setup includes RLS policies. A signed-in user can only access their own lists and tasks.

## Deploy to Vercel

1. Push the project to GitHub. Keep `.env.local` out of the repository.
2. Import the repository into [Vercel](https://vercel.com/).
3. Add these environment variables in the Vercel project settings for Production and Preview:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy the project.
5. Add the deployed Vercel URL to Supabase under **Authentication → URL Configuration**. Use it as the Site URL and add it to the allowed redirect URLs when email confirmation is enabled.

Vercel detects the Vite setup automatically. The build command is `npm run build`, and the output directory is `dist`.

## Project structure

```text
.
├── public/
├── src/
│   ├── App.jsx          # App screens and task/list actions
│   ├── main.jsx         # React entry point
│   ├── styles.css       # Styling
│   └── supabase.js      # Supabase client
├── supabase/schema.sql  # Database tables and RLS policies
├── .env.example
├── package.json
└── vercel.json
```

## Security

The app uses Supabase Auth for passwords and sessions. The only values used in the frontend are the Supabase Project URL and Publishable key. Access to the database is controlled by the signed-in user's session and the RLS policies in `supabase/schema.sql`.

Do not put a Supabase `service_role` key, database password, or any other secret in a `VITE_` environment variable.
