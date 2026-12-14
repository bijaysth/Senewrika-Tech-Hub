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

PUBLISH (Cloudflare Pages — Git integration):
1. Push this repository to GitHub (origin: git@github.com:rawbinn/Senewrika-Tech-Hub.git).
2. In the Cloudflare dashboard go to Workers & Pages -> Create -> Pages -> Connect to Git.
3. Select the repository and use these settings:
   - Framework preset: None
   - Build command: (leave empty)
   - Build output directory: / (repository root)
4. Deploy. Cloudflare serves 404.html automatically and applies the _headers file.
5. Optional: add your domain under Custom domains; SSL is enabled automatically.

ALTERNATIVE (manual):
Upload the extracted files to your hosting web root (often public_html), keeping index.html directly in that folder.

NOTES:
Article text is starter sample content. Forms are visual demos until connected to a form service/backend. Images are remote demo images and need internet access; replace them with licensed/owned images before publication.
