SENEWRIKA TECH HUB — REFERENCE-MATCHED MULTI-PAGE HTML

This edition follows the supplied screenshot more closely:
- Dark navy / cyan header and logo treatment
- Horizontal navigation
- Wide gaming hero banner with welcome heading
- Six colored category cards
- Three-column Latest Posts / Top Games / Newsletter area
- Trust strip and footer
- Individual category and article pages retained with working links

PREVIEW:
1. Extract the ZIP.
2. Open index.html in Chrome, Edge or Firefox.
3. Click menu items, category cards and article titles to navigate.

PUBLISH (Vercel — Git integration):
1. Push this repository to GitHub (origin: git@github.com:rawbinn/Senewrika-Tech-Hub.git).
2. In the Vercel dashboard: Add New -> Project -> Import the Git repository.
3. Use these settings (static site at repo root):
   - Framework Preset: Other
   - Root Directory: . (default)
   - Build Command: (leave empty)
   - Output Directory: (leave empty — Vercel serves HTML/CSS/JS from the root)
4. Deploy. Vercel serves 404.html for missing paths and applies security/cache headers from vercel.json.
5. Optional: Project Settings -> Domains to add your custom domain; HTTPS is automatic.

CLI alternative:
   npm i -g vercel
   vercel          # preview
   vercel --prod   # production

ALTERNATIVE (manual):
Upload the extracted files to your hosting web root (often public_html), keeping index.html directly in that folder.

NOTES:
Article text is starter sample content. Forms are visual demos until connected to a form service/backend. Images are remote demo images and need internet access; replace them with licensed/owned images before publication.
