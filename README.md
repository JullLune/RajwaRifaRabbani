# Rajwa Rifa Rabbani — Personal Portfolio

A Flask-powered personal portfolio with a dedicated Exoplanet Classifier A09 case study. The site is built with **Flask, Jinja HTML templates, CSS, JavaScript, and Tailwind CSS**. It is structured for GitHub and Vercel deployment.

## Selected work

- **Exoplanet Classifier v2:** [public browser demo](https://exoplanet-classifier-rajwa-tess.rajwa-friend-9904.chatgpt.site/), linked from the portfolio’s existing case study. The original web app and Windows download remain available.
- **NECA / ALYA:** educational image-classification case study at `/projects/neca`. It is not a diagnostic tool, and no private model or imagery is hosted here.
- **Projectile Motion:** dependency-free browser preview at `/projects/projectile-motion`; the original source and previous hosting address are documented on the Projects page.

## Highlights

- Separate navigation pages: Home, About, Experience, Projects, Toolkit, GitHub, and Contact.
- Exoplanet Classifier is the featured academic project, with its own detailed case study.
- Embedded live preview of the hosted Exoplanet Classifier web application.
- Two application access paths: live web app and Windows desktop executable.
- Automatic Windows download fallback: `/download/exoplanet.exe` is checked first; when the binary is absent or cannot be served, visitors are directed to the supplied Google Drive backup.
- Live public GitHub profile/repository data via GitHub's public API, with graceful error handling.
- Responsive editorial / archival field-notes design based on the Exoplanet Classifier visual identity.

## Project structure

```text
RajwaRifaRabbani_Portfolio/
├── app.py
├── requirements.txt
├── .python-version
├── .env.example
├── .gitignore
├── .vercelignore
├── vercel.json
├── README.md
├── DEPLOYMENT.md
├── run_local.bat
├── run_local.sh
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── about.html
│   ├── experience.html
│   ├── projects.html
│   ├── exoplanet.html
│   ├── toolkit.html
│   ├── github.html
│   ├── contact.html
│   └── 404.html
├── public/
│   ├── css/app.css
│   ├── js/app.js
│   └── download/
│       └── README.txt
└── tests/test_smoke.py
```

## Run locally (Windows)

1. Install Python 3.12 or newer.
2. Open the project folder in Command Prompt.
3. Run:

```bat
run_local.bat
```

Then open `http://127.0.0.1:5000`.

## Run locally (macOS / Linux)

```bash
chmod +x run_local.sh
./run_local.sh
```

Or install manually:

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

## Windows EXE download setup

The download folder is intentionally prepared and contains a README placeholder. To add the Windows application, put the executable at this exact path:

```text
public/download/exoplanet.exe
```

No code changes are needed. The case-study download button checks the file and downloads it when available. If the file is missing or the check fails, it falls back to the supplied Google Drive link:

`https://drive.google.com/file/d/1OYoWHIYMreZZZlJfLhGTMn-1mMBGQuDP/view?usp=sharing`

Make sure the Google Drive file has general access set to **Anyone with the link**.

### Important binary size note

- GitHub blocks ordinary Git objects larger than 100 MiB. GitHub recommends Git LFS or GitHub Releases for large binaries.
- Vercel Hobby has a 100 MB static-file source upload limit. If the EXE is larger than this, do not put it in the Vercel deployment. Keep it in Google Drive (or a GitHub Release) and let the fallback serve it.
- If the EXE fits within the applicable limits, committing `public/download/exoplanet.exe` is sufficient for the website to serve it.

## Deploy to GitHub

Create a new empty public repository owned by `JullLune` with this exact name:

`RajwaRifaRabbani`

Do not initialize the remote repository with an extra README, license, or `.gitignore` because these files already exist in this project. From the extracted project root:

```bash
git init
git add .
git commit -m "Initial release: Rajwa Rifa Rabbani Portfolio"
git branch -M main
git remote add origin https://github.com/JullLune/RajwaRifaRabbani.git
git push -u origin main
```

If the `origin` remote already exists:

```bash
git remote set-url origin https://github.com/JullLune/RajwaRifaRabbani.git
git add .
git commit -m "Update Rajwa Rifa Rabbani Portfolio"
git push origin main
```

## Deploy to Vercel

Vercel supports Flask as a Python application. The repository exposes a top-level `app` instance in root `app.py`, includes `requirements.txt`, and keeps web assets in `public/`.

1. Push the repository to GitHub.
2. Open <https://vercel.com/new> and import `JullLune/RajwaRifaRabbani`.
3. Set the Root Directory to `./`.
4. Leave the Build Command and Output Directory blank (Flask auto-detection handles the Python app).
5. Deploy.

No Node build is required. Tailwind utility classes are loaded from the Tailwind CDN; the website's core layout and visual identity are in the local `public/css/app.css` file. Google Fonts and the Tailwind CDN require an internet connection in the visitor's browser.

## Routes

| Route | Page |
|---|---|
| `/` | Personal home page |
| `/about` | About Rajwa |
| `/experience` | Experience and education |
| `/projects` | Selected projects |
| `/projects/exoplanet-classifier` | Detailed Exoplanet Classifier case study |
| `/toolkit` | Tools and technical interests |
| `/github` | Live GitHub profile and repository list |
| `/contact` | Contact and collaboration links |
| `/download/exoplanet.exe` | Windows download or Google Drive fallback |
| `/api/health` | Deployment health check |

## Content notes

Experience and education entries are based on public profile details available when this portfolio was assembled. Review dates and descriptions before publishing if your profile has changed. Toolkit technologies are presented as selected experience and project stack, not equal proficiency in every tool.

Exoplanet Classifier is an educational/research prototype for candidate assessment. Its model output is not an official exoplanet confirmation.
