# Supabase: a real backend for the site

## Why the site needs a backend

In Project 2 the content of the site (categories and elements) lived in two files in the code:
`public/data/categories.json` and `public/data/elements.json`. To add a new element, somebody had to
edit the JSON file, commit it and deploy the site again. That is fine for a school project,
but a real owner of an online school does not edit code.

Project 4 adds an **admin part**: the owner signs in and changes the content in the browser.
For that, the data must live **outside the code**, in a place that both parts of the site can reach:

- the **admin part** writes to it (new elements, new texts, new pictures);
- the **site for students** reads from it.

Such a place is a **backend**: a database, an API to talk to it, a sign-in for the admin and a storage for pictures.
[Supabase](https://supabase.com) gives all of these ready to use, on a free plan,
so I can build a real working admin part now and keep my focus on React.

```text
Admin part (/admin)                     Supabase                          Site for students
-------------------                     --------                          -----------------
signs in                      ->        Auth (one admin user)
edits elements, categories    ->        tables categories, elements
                                        (the draft: students never see it)
uploads pictures              ->        Storage bucket "images"
clicks Publish                ->        new row in table releases     ->   reads the newest release
                                        (a snapshot of the draft)
```

**Why a draft and a Publish button.** The owner can work on a new element for several days, save it many times
and publish it only when it is ready. Students always see the last published version, never a half-finished one.

## Why this makes a move to my own backend easier

The components never talk to Supabase directly. They call the functions in `src/api.js`:
`getCategories()`, `getCategory(id)`, `getElements(categoryId)`, `getAllElements()`.
These functions return the data in exactly the same shape as the JSON files did.

This already worked once: when the data moved from the JSON files to Supabase,
**only `src/api.js` changed**, and not a single component.

Later I want to write my own backend (for example an ASP.NET Core Web API in C#).
Then the same thing will happen again: the functions in `api.js` will call my API with `fetch`,
and the components will stay as they are. The database structure in Supabase (`categories`, `elements`,
`releases`) is also a ready plan for the tables and endpoints of my own backend.

## What Supabase gives

| Part | What it is | Used here for |
| --- | --- | --- |
| Database | A PostgreSQL database | Tables `categories`, `elements`, `releases`, `site_state` |
| Data API | An API that Supabase creates by itself for every table | The site reads and the admin writes without a server of my own |
| Auth | Sign-in with email and password | The one admin user |
| Storage | File storage, like a folder in the cloud | Pictures that the admin uploads |
| `@supabase/supabase-js` | The JavaScript library for all of the above | `src/supabase.js` and `src/api.js` |

**Free plan** (enough for this project): 2 projects, 500 MB database, 1 GB file storage, 5 GB traffic per month.
Two things to remember:

- a free project **pauses after 7 days without visits**. Then the site cannot load data.
  Open the project in the Supabase dashboard and click **Resume project**;
- the free plan has **no automatic backups**.

## Setting up Supabase from scratch

### 1. Create a project

1. Sign up at [supabase.com](https://supabase.com) (signing in with GitHub is the fastest way).
2. **New project**: give it a name, choose a region close to the users (Europe), and create a database password.
   Save the password in a password manager. The site does not need it.
3. Wait a minute or two until the project is ready.

### 2. Create the tables and add the data

1. In the dashboard open **SQL Editor → New query**.
2. Paste the whole script [`supabase/setup.sql`](../supabase/setup.sql) and click **Run**. Run it only once.

The script creates:

| Table | What is in it |
| --- | --- |
| `categories` | The categories (draft: the admin edits it) |
| `elements` | The elements (draft: the admin edits it) |
| `releases` | Every Publish adds one row. Its `siteData` column holds a snapshot of everything: `{ "categories": [...], "elements": [...] }` |
| `site_state` | One row with `lastChangeAt`: the time of the last change in the draft. The admin part compares it with the newest release to show "unpublished changes" |

It also adds the access rules, a Storage bucket `images`, the current 4 categories and 24 elements,
and a first release, so the site has something to show from the start.

The column names are in camelCase in quotes, for example `"categoryId"`, so that they are the same as in the JSON files
and the components did not need any changes. (Without quotes PostgreSQL turns every name into lower case.)

### 3. Access rules: GRANT and Row Level Security

Everybody can see the publishable key (it is in the JavaScript of the site), so the database itself must decide
who may do what. There are two levels, and **both** are needed:

1. **GRANT: may this role use the table at all?**
   `grant select on releases to anon, authenticated;`
2. **Row Level Security (RLS): which rows may it read or change?**
   `create policy "everyone reads releases" on releases for select to anon, authenticated using (true);`

Supabase has two roles for visitors:

- `anon`: anybody who opened the site, not signed in;
- `authenticated`: the signed-in admin.

| Table | `anon` (students) | `authenticated` (admin) |
| --- | --- | --- |
| `releases` | read | read, add (Publish) |
| `categories`, `elements` | nothing | read, add, change, delete |
| `site_state` | nothing | read |
| Storage `images` | view pictures | upload, replace, delete |

So a student cannot see the draft, and nobody except the admin can change anything.

> **A mistake on the way.** The first version of the script had only RLS and no GRANT.
> The site got `401` and `{"code": "42501", "message": "permission denied for table releases"}`.
> New Supabase projects do not give the roles access to new tables by themselves. Every new table needs
> a GRANT **and** an RLS policy.

### 4. Create the admin user and close sign-ups

1. **Authentication → Users → Add user → Create new user**: an email and a password, tick **Auto Confirm User**.
   The email does not have to be real (for example `admin@poledance.test`): Supabase does not send it anything.
2. **Authentication → Sign In / Providers**: turn off **Allow new users to sign up** and click **Save**.
   Otherwise anybody could create an account and become `authenticated`.

### 5. Connect the React project

**Two values are needed:** the **Project URL** and the **publishable key** (it starts with `sb_publishable_`).
Both are shown in the **Connect** dialog at the top of the dashboard, and in **Project Settings → API Keys**.

- The publishable key is **public**. It only lets a visitor do what GRANT and RLS allow.
- The **secret key** (`sb_secret_...`, the old name is `service_role`) skips all the rules.
  **Never** put it in the code, in `.env.local`, in Vercel or in a chat.

The Connect dialog may show code for Next.js. This project uses Vite and plain `@supabase/supabase-js`;
`@supabase/ssr` is not needed.

**a) Install the library**

```bash
npm install @supabase/supabase-js
```

**b) Create `.env.local` in the project root** (next to `package.json`):

```text
VITE_SUPABASE_URL=https://<project-id>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

- Vite gives the code only the variables whose names start with `VITE_`.
  In the code they are read as `import.meta.env.VITE_SUPABASE_URL`.
- `.gitignore` has `*.local`, so this file is never committed. Everybody who clones the project creates their own.
- Vite reads `.env.local` only when it starts: **restart `npm run dev`** after creating or changing it.

**c) Create `src/supabase.js`**: one Supabase client for the whole site.

```js
// Connection to the Supabase project. The URL and the publishable key come from .env.local (Vercel: Environment Variables).
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);
```

**d) Add the same two variables in Vercel.** `.env.local` is not on GitHub, so Vercel does not have it.
**Settings → Environment Variables**: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
for Production and Preview, then deploy again. Vercel may suggest removing the "public prefix" `VITE_`:
keep it, because Vite needs it.

## The changes in `src/api.js`

### Before: the data came from JSON files

```js
export async function getCategories() {
    const response = await fetch("/data/categories.json");
    // fetch does NOT treat 404 "file not found" as an error
    if (!response.ok) {
        throw new Error('Could not load categories');
    }
    return response.json();
}
```

`getAllElements` did the same with `elements.json`, and `getElements(categoryId)` loaded `elements.json` once more by itself.

### After: the data comes from the newest release in Supabase

**1. One internal function that reads the newest release**

```js
// Loads the latest published version of the site from Supabase (the newest row in releases) and returns its siteData:
// a ready JavaScript object { categories: [...], elements: [...] }.
async function getPublished() {
    const { data, error } = await supabase
        .from('releases')                             // which table
        .select('siteData')                           // which columns ('*' = all)
        .order('createdAt', { ascending: false })     // newest first
        .limit(1)                                     // only 1 row
        .single();                                    // return one object, not an array

    if (error) throw error;

    return data.siteData;
}
```

- Supabase **always** answers with an object `{ data, error }`. It does not throw an error by itself,
  so `if (error) throw error;` passes the error on, and the page shows its "could not be loaded" state.
- Without `.order(...)` the database would return *some* row, not always the newest one.
- `.single()` returns one object instead of an array with one object.
- `data` is the **row** of the table: `{ siteData: {...} }`. The snapshot itself is inside it, so the function returns `data.siteData`.
- There is no `export`: only the functions in `api.js` call it, the components do not.

**2. `getCategories` and `getAllElements` take their list from the release**

```js
export async function getCategories() {
    const siteData = await getPublished();
    return siteData.categories;
}
```

`getAllElements` is the same and returns `siteData.elements`.
`response.ok` and `response.json()` are gone: they belong to `fetch`. `getPublished()` already returns
a ready JavaScript object and already throws on an error.

**3. `getElements` and `getCategory` reuse the functions above**

```js
export async function getElements(categoryId) {
    return (await getAllElements()).filter(element => element.categoryId === categoryId);
}
```

`getCategory(id)` is the same with `getCategories()` and `find`.
The brackets matter: `(await getAllElements())` first waits for the array, then `.filter` runs on it.
`await getAllElements().filter(...)` would call `.filter` on a Promise and fail with
`getAllElements(...).filter is not a function`.

The components (`CatalogPage`, `CategoryPage`, `ElementPage`) did not change at all.

### How to check it

Open the site, then the browser DevTools (**F12**) → **Network**:

- there are requests to `<project-id>.supabase.co/rest/v1/releases?select=siteData...` with status **200**;
- there are **no** requests to `/data/categories.json` or `/data/elements.json`.

In `npm run dev` every request is made twice because of StrictMode. That is normal.

## Where the ready-made Supabase functions come from

The code does not check passwords, store tokens or talk to the database over HTTP by itself.
All of this is done by the library **`@supabase/supabase-js`** (installed with `npm install @supabase/supabase-js`).
`src/supabase.js` creates one **client** with `createClient(url, key)` and exports it as `supabase`.
Every function below is a method of this client, described in the
[Supabase JavaScript reference](https://supabase.com/docs/reference/javascript/introduction).

There are two groups:

- `supabase.from(...)`: the **database**. It builds a request to a table, Supabase runs it in PostgreSQL
  and checks GRANT and Row Level Security.
- `supabase.auth...`: **Auth**, signing in and out. Supabase checks the email and password on its server
  and keeps the result (the **session**) in the browser.

| Function | Where it is used | What it does | Docs |
| --- | --- | --- | --- |
| `createClient(url, key)` | `src/supabase.js` | Creates the connection to the project. All other calls go through it | [createClient](https://supabase.com/docs/reference/javascript/initializing) |
| `from('releases').select('siteData')` | `getPublished` in `src/api.js` | Chooses the table and the columns | [select](https://supabase.com/docs/reference/javascript/select) |
| `.order('createdAt', { ascending: false })` | `getPublished` | Sorts the rows, newest first | [order](https://supabase.com/docs/reference/javascript/order) |
| `.limit(1)`, `.single()` | `getPublished` | Takes one row and returns it as an object, not an array | [limit](https://supabase.com/docs/reference/javascript/limit), [single](https://supabase.com/docs/reference/javascript/single) |
| `auth.signInWithPassword({ email, password })` | `AdminLoginPage` | Sends the email and password to Supabase. If they are right, Supabase creates a session and the library saves it in `localStorage` | [signInWithPassword](https://supabase.com/docs/reference/javascript/auth-signinwithpassword) |
| `auth.getSession()` | `AdminLayout` | Reads the saved session: an object if somebody is signed in, `null` if not. That is why the admin stays signed in after a page reload | [getSession](https://supabase.com/docs/reference/javascript/auth-getsession) |
| `auth.signOut()` | `AdminSidebar` (Log out) | Ends the session and removes it from the browser | [signOut](https://supabase.com/docs/reference/javascript/auth-signout) |

**Two rules that are true for all of them:**

1. They are `async`: call them with `await` (or `.then`).
2. They do **not throw** errors. They always return an object `{ data, error }`, and the code must check `error` itself.
   That is why `getPublished` has `if (error) throw error;` and `AdminLoginPage` has `if (signInError) ...`
   instead of `try` / `catch`.

**Who may sign in.** Sign-ups are turned off (step 4 above), so `signInWithPassword` works only for users
that were added by hand in **Authentication → Users**. The session itself only proves *who* the user is;
what the user may do with the data is decided by GRANT and Row Level Security in the database.
`AdminLayout` only hides the admin pages from visitors who are not signed in.

## Errors and what they mean

| What you see | Reason | What to do |
| --- | --- | --- |
| `supabaseUrl is required` | Vite does not see `.env.local` | Check the file name and place, restart `npm run dev`. On Vercel: add the variables and deploy again |
| `401`, code `42501`, `permission denied for table ...` | The role has no GRANT on the table | Run the `grant` lines from `setup.sql` |
| Code `PGRST116`, `JSON object requested, multiple (or no) rows returned` | `.single()` found no row: `releases` is empty, or RLS hides it | Check the table in **Table Editor** and the RLS policy |
| Code `42703`, `column ... does not exist` | The column name in the code is different from the table | Compare the names, including upper and lower case |
| Nothing loads, the dashboard says the project is paused | The free project had no visits for 7 days | **Resume project** in the dashboard |

## Read more

- [Supabase with React](https://supabase.com/docs/guides/getting-started/quickstarts/reactjs)
- [JavaScript: select](https://supabase.com/docs/reference/javascript/select), [order](https://supabase.com/docs/reference/javascript/order), [single](https://supabase.com/docs/reference/javascript/single)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [API keys](https://supabase.com/docs/guides/api/api-keys)
- [Vite: Env Variables and Modes](https://vite.dev/guide/env-and-mode)
- [Free plan limits and pausing](https://supabase.com/pricing)
