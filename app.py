"""Rajwa Rifa Rabbani — personal portfolio and Exoplanet Classifier showcase.

Flask entry point for local use and Vercel Python Functions.
Static assets live in public/ so Vercel can serve them through its CDN.
"""
from __future__ import annotations

import os
from datetime import datetime
from pathlib import Path
from flask import Flask, jsonify, redirect, render_template, request, send_file

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DOWNLOAD_DIR = PUBLIC_DIR / "download"

GITHUB_PROFILE = "https://github.com/JullLune"
GITHUB_REPOSITORY = "https://github.com/JullLune/ExoplanetClassifierAstroPhysicsUPI"
LINKEDIN_PROFILE = "https://www.linkedin.com/in/rajwarifa/"
EXOPLANET_WEB_APP = "https://exoplanetclassifierastrophysicsupi.vercel.app/"
EXOPLANET_V2_APP = "https://exoplanet-classifier-rajwa-tess.rajwa-friend-9904.chatgpt.site/"
NECA_NOTES = "https://github.com/JullLune/rajwaxalya/blob/main/README.md"
NECA_PORTABLE_REVISION = "e8aa5ab84752a2ef02763f6670382cc49d07ea49"
NECA_PORTABLE_SHA256 = "f6f0b545eacb7c9cb24d4cf6cd0779d20f37a04e25c43801ce623f64b00631e7"
EXOPLANET_DRIVE_FALLBACK = (
    "https://drive.google.com/file/d/1OYoWHIYMreZZZlJfLhGTMn-1mMBGQuDP/view?usp=sharing"
)

app = Flask(__name__, static_folder=str(PUBLIC_DIR), static_url_path="")
app.config.update(
    SEND_FILE_MAX_AGE_DEFAULT=31536000,
    MAX_CONTENT_LENGTH=1024 * 1024 * 1024,
)


@app.context_processor
def inject_global_context():
    return {
        "github_profile": GITHUB_PROFILE,
        "github_repository": GITHUB_REPOSITORY,
        "linkedin_profile": LINKEDIN_PROFILE,
        "exoplanet_web_app": EXOPLANET_WEB_APP,
        "exoplanet_v2_app": EXOPLANET_V2_APP,
        "neca_notes": NECA_NOTES,
        "exoplanet_drive_fallback": EXOPLANET_DRIVE_FALLBACK,
        "current_year": datetime.now().year,
    }


@app.get("/")
def index():
    return render_template("index.html", page="home", title="Rajwa Rifa Rabbani — Physics, Software & Computation")


@app.get("/about")
def about():
    return render_template("about.html", page="about", title="About — Rajwa Rifa Rabbani")


@app.get("/experience")
def experience():
    return render_template("experience.html", page="experience", title="Experience & Education — Rajwa Rifa Rabbani")


@app.get("/projects")
def projects():
    return render_template("projects.html", page="projects", title="Projects — Rajwa Rifa Rabbani")


@app.get("/projects/exoplanet-classifier")
def exoplanet_project():
    exe_path = DOWNLOAD_DIR / "exoplanet.exe"
    return render_template(
        "exoplanet.html",
        page="projects",
        title="Exoplanet Classifier — Project A09",
        exe_available=exe_path.is_file() and exe_path.stat().st_size > 0,
    )


@app.get("/projects/neca")
def neca_project():
    return render_template("neca.html", page="projects", title="NECA / ALYA — Rajwa Rifa Rabbani")


@app.get("/projects/neca/preview")
def neca_preview():
    return render_template(
        "neca_preview.html",
        page="projects",
        title="NECA Portable Preview — Rajwa Rifa Rabbani",
        portable_url=f"https://raw.githubusercontent.com/JullLune/rajwaxalya/{NECA_PORTABLE_REVISION}/portable/",
        portable_source=f"https://github.com/JullLune/rajwaxalya/tree/{NECA_PORTABLE_REVISION}/portable",
        portable_sha256=NECA_PORTABLE_SHA256,
    )


@app.get("/projects/projectile-motion")
def projectile_project():
    return render_template("projectile.html", page="projects", title="Projectile Motion — Rajwa Rifa Rabbani")


@app.get("/arcade")
def arcade():
    return render_template("arcade.html", page="", title="JullLune Mini Arcade — Rajwa Rifa Rabbani")


@app.get("/toolkit")
def toolkit():
    return render_template("toolkit.html", page="toolkit", title="Toolkit — Rajwa Rifa Rabbani")


@app.get("/github")
def github():
    return render_template("github.html", page="github", title="GitHub — Rajwa Rifa Rabbani")


@app.get("/contact")
def contact():
    return render_template("contact.html", page="contact", title="Contact — Rajwa Rifa Rabbani")


@app.route("/download/exoplanet.exe", methods=["GET", "HEAD"])
def download_exoplanet():
    """Serve the local executable when deployed; otherwise use the Drive fallback.

    Put the Windows binary at public/download/exoplanet.exe. On Vercel, public/
    assets are CDN-served; this route supports local Flask and missing-file fallback.
    """
    exe_path = DOWNLOAD_DIR / "exoplanet.exe"
    if exe_path.is_file() and exe_path.stat().st_size > 0:
        return send_file(
            exe_path,
            mimetype="application/octet-stream",
            as_attachment=True,
            download_name="ExoplanetClassifier.exe",
            conditional=True,
            max_age=0,
        )
    if request.method == "HEAD":
        return jsonify({
            "available": False,
            "fallback": EXOPLANET_DRIVE_FALLBACK,
            "message": "Executable is not bundled; use the Google Drive fallback.",
        }), 404
    return redirect(EXOPLANET_DRIVE_FALLBACK, code=302)


@app.get("/api/health")
def health():
    exe_path = DOWNLOAD_DIR / "exoplanet.exe"
    return jsonify({
        "status": "ok",
        "application": "Rajwa Rifa Rabbani Portfolio",
        "project": "Exoplanet Classifier",
        "download_file_available": exe_path.is_file() and exe_path.stat().st_size > 0,
    })


@app.errorhandler(404)
def not_found(_error):
    return render_template("404.html", page="", title="Page not found"), 404


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=os.environ.get("FLASK_DEBUG") == "1")
