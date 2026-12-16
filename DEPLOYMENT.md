# Deployment checklist

## Before pushing

- [ ] Review all education and experience dates.
- [ ] Confirm the public LinkedIn and GitHub profile URLs.
- [ ] Ensure `public/download/exoplanet.exe` is present only if the binary is small enough for both GitHub and the Vercel plan. Otherwise keep the Google Drive fallback.
- [ ] Set the Google Drive backup to "Anyone with the link".
- [ ] Run the site locally and test mobile navigation, GitHub page, embedded app preview, and download fallback.

## GitHub

```bash
git init
git add .
git commit -m "Initial release: Rajwa Rifa Rabbani Portfolio"
git branch -M main
git remote add origin https://github.com/JullLune/RajwaRifaRabbani.git
git push -u origin main
```

If the repo exists already, create it empty before pushing. If `origin` is configured, update it with `git remote set-url origin ...`.

## Vercel

Import the GitHub repository `JullLune/RajwaRifaRabbani` at https://vercel.com/new. Use repository root `./`, leave build/output commands blank, and deploy. Vercel detects the Flask instance exported from `app.py`.

After deploy, test:

- `/api/health`
- `/projects/exoplanet-classifier`
- `/download/exoplanet.exe` (either downloads the binary or redirects to Drive)
- CSS/JS loading and GitHub API behavior.

## Known external dependencies

- Tailwind CSS Play CDN and Google Fonts are loaded by the browser.
- GitHub statistics/repositories use GitHub's unauthenticated public REST API and may be rate-limited.
- The live Exoplanet Classifier is embedded from its Vercel URL; if browser framing policy blocks it, the page offers an open-in-new-tab link.
- The Google Drive fallback depends on the file's share permission and Google Drive availability.
