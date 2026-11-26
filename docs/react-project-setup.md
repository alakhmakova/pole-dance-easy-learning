# Creating a React project from scratch

This is how this project was created, step by step, from an empty folder to a live site on Vercel.
The same steps work for any new React project.

## 1. What you need on your computer

| Tool | What it is for | How to check it |
| --- | --- | --- |
| [Node.js](https://nodejs.org/en) 20.19 or newer | Runs JavaScript outside the browser: the development server, the build, ESLint | `node -v` |
| npm | Installs packages (libraries). It comes together with Node.js | `npm -v` |
| [Git](https://git-scm.com) | Saves the history of the code (commits) | `git --version` |
| A [GitHub](https://github.com) account | Keeps the code online; Vercel takes the code from there | |
| A code editor, for example [VS Code](https://code.visualstudio.com) | Writing the code | |

## 2. Create the project with Vite

[Vite](https://vite.dev) is a tool that creates a new React project, runs it while you work
and builds the final site. (The older tool, Create React App, is not supported any more.)

Open a terminal in the folder where your projects live and run:

```bash
npm create vite@latest pole-dance-easy-learning
```

Vite asks a few questions. Choose:

- **Framework:** React
- **Variant:** JavaScript

If Vite asks more questions (for example, whether to install the packages and start now),
the default answers are fine. Then:

```bash
cd pole-dance-easy-learning
npm install
npm run dev
```

- `npm install` reads `package.json` and downloads all packages into the `node_modules` folder.
- `npm run dev` starts the development server. Open the address it prints, usually http://localhost:5173.
  The page updates by itself every time you save a file. Stop the server with **Ctrl+C**.

Read more: [Vite: Getting Started](https://vite.dev/guide/), [React: Build a React app from scratch](https://react.dev/learn/build-a-react-app-from-scratch).

## 3. What Vite created

| File or folder | What it is |
| --- | --- |
| `index.html` | The only HTML page of the site. It has one empty `<div id="root">`; React draws the whole site inside it |
| `src/main.jsx` | The starting point of the JavaScript: it finds `root` and renders the `App` component into it |
| `src/App.jsx` | The main component. Everything else is placed inside it |
| `src/index.css` | Global styles for the whole site |
| `src/assets/` | Pictures that components import |
| `public/` | Files copied to the site as they are and loaded by their URL, for example `favicon.svg` |
| `package.json` | The project name, the commands (`dev`, `build`, `lint`, `preview`) and the list of packages |
| `package-lock.json` | The exact versions of all installed packages. Commit it, so everybody gets the same versions |
| `node_modules/` | The installed packages. Never commit it: `npm install` creates it again |
| `vite.config.js` | Vite settings (here only the React plugin) |
| `eslint.config.js` | ESLint settings: rules that check the code (`npm run lint`) |
| `.gitignore` | Files Git must not save: `node_modules`, `dist`, `*.local` and others |

## 4. Remove the template content

The new project shows a demo page with a counter and the Vite and React logos. Before writing your own code:

- delete the demo content from `src/App.jsx` and `src/App.css`;
- delete the demo pictures: `src/assets/react.svg`, `src/assets/vite.svg`, `src/assets/hero.png`, `public/icons.svg`;
- write your own `<title>` in `index.html`.

## 5. Plan the folders

There is no single required structure. This project uses:

```text
src/
  components/   reusable parts: Header, Footer, CategoryCard, SearchBox...
  pages/        one component per address: CatalogPage, CategoryPage, ElementPage
  api.js        all functions that load data
  App.jsx       the routes
```

Keeping all data loading in `api.js` turned out to be important: when the data moved from JSON files
to Supabase, only this one file had to change (see [supabase.md](supabase.md)).

## 6. Add React Router (pages with their own addresses)

```bash
npm install react-router
```

1. In `src/main.jsx`, wrap `<App />` in `<BrowserRouter>`.
2. In `src/App.jsx`, describe the pages with `<Routes>` and `<Route path="..." element={...} />`.
3. Move between pages with `<Link to="...">` instead of `<a href="...">`.

Why BrowserRouter and not HashRouter, and why `Link`: [routing.md](routing.md).

## 7. Put the code on GitHub

Vite does not create a Git repository, so do it yourself:

1. On GitHub, create a **new empty repository** (no README, no .gitignore: the project already has them).
2. In the project folder:

```bash
git init
git add .
git commit -m "Create React project with Vite"
git branch -M main
git remote add origin https://github.com/<your-name>/<repository-name>.git
git push -u origin main
```

Before the first commit, check that `node_modules` and files ending with `.local` are **not** in `git status`:
`.gitignore` should already exclude them.

## 8. Publish the site on Vercel

1. Sign in to [Vercel](https://vercel.com) with your GitHub account.
2. **Add New → Project**, choose the repository and click **Import**.
3. Vercel recognises Vite by itself: build command `npm run build`, output folder `dist`. Click **Deploy**.
4. If the project uses environment variables (this project does, for Supabase), add them in
   **Settings → Environment Variables** and deploy again: see [supabase.md](supabase.md).

After that, every push to `main` updates the live site. A push to another branch (for example `admin`)
gets its own **Preview** address, so the live site does not change until the branch is merged.

With BrowserRouter, Vercel also needs `vercel.json`, which returns `index.html` for every address.
Otherwise refreshing a page like `/category/flexibility` gives a 404 error (more in [routing.md](routing.md)).

Read more: [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite).

## 9. Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs all packages from `package.json` (after cloning, or after somebody added a package) |
| `npm install <package>` | Adds a new package and writes it into `package.json` |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the final site into `dist` |
| `npm run preview` | Opens the built site from `dist` locally |
| `npm run lint` | Checks the code with ESLint |
