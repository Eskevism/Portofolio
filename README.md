# Kevin Cahya Aryaputra — Interactive DKV Portfolio

Interactive Visual Communication Design (DKV) portfolio & case study blog built with **HTML5, CSS3, and ES Modules Vanilla JavaScript**, ready for zero-config deployment on **Vercel**.

- **Home (`index.html`)**: Cursor-reactive Hero artboard, **Featured Works** highlight carousel, interactive **Bento Playground** (Kinetic Type Tester, 12-color Mood Palette Switcher, Sticker Stamp Pad), Dark/Light mode toggle, and About section with a **Live Age Counter** (born July 29, 2005).
- **All Works (`works.html` / `/works`)**: Complete searchable and filterable archive of Graphic Design, Photography, Video Editing, and Motion Graphics case studies.
- **Protected Studio Admin (`admin.html` / `/admin` + `api/studio-auth.js`)**: Drag-and-drop blog editor isolated from public pages and protected on Vercel by `ADMIN_PASSWORD`.

## Deploying to Vercel

1. Push this folder's contents to a GitHub repository.
2. On [Vercel](https://vercel.com), click **Add New Project** → import the repository → **Deploy**.
3. Optional: add `ADMIN_PASSWORD` under **Settings → Environment Variables** in Vercel and redeploy to enable password-protected online access to `/admin`.
