"""Basic route and download-fallback checks. Run with: pytest -q"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


def test_routes_and_download_fallback():
    from app import app

    app.config.update(TESTING=True)
    client = app.test_client()

    for path in ["/", "/about", "/experience", "/projects", "/projects/exoplanet-classifier", "/toolkit", "/github", "/contact"]:
        response = client.get(path)
        assert response.status_code == 200, (path, response.status_code)

    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.get_json()["status"] == "ok"

    exe_path = ROOT / "public" / "download" / "exoplanet.exe"
    if not exe_path.exists():
        response = client.get("/download/exoplanet.exe", follow_redirects=False)
        assert response.status_code in (302, 307)
        assert "drive.google.com" in response.headers["Location"]


def test_required_static_assets_exist():
    assert (ROOT / "public" / "css" / "app.css").is_file()
    assert (ROOT / "public" / "js" / "app.js").is_file()
    assert (ROOT / "templates" / "index.html").is_file()


def test_refreshed_portfolio_keeps_original_destinations():
    from html.parser import HTMLParser
    from app import app, EXOPLANET_V2_APP, EXOPLANET_WEB_APP, EXOPLANET_DRIVE_FALLBACK, NECA_NOTES

    class Links(HTMLParser):
        def __init__(self):
            super().__init__()
            self.values = set()

        def handle_starttag(self, tag, attrs):
            self.values.update((key, value) for key, value in attrs if key in {"href", "src", "id"})

    client = app.test_client()
    def page(path):
        response = client.get(path)
        assert response.status_code == 200
        html = response.get_data(as_text=True)
        links = Links()
        links.feed(html)
        return html, links.values

    _, home = page("/")
    _, projects = page("/projects")
    _, exoplanet = page("/projects/exoplanet-classifier")
    neca, notes = page("/projects/neca")
    _, projectile = page("/projects/projectile-motion")
    assert all(("href", EXOPLANET_V2_APP) in links for links in (home, projects, exoplanet))
    assert ("src", EXOPLANET_WEB_APP) in exoplanet
    assert ("href", "/download/exoplanet.exe") in exoplanet
    assert ("href", EXOPLANET_DRIVE_FALLBACK) in exoplanet
    assert all(("id", anchor) in projects for anchor in ("projectile", "rain", "neca"))
    assert ("href", "/projects/projectile-motion") in projects
    assert ("href", "https://lnzmu01pyhost.pythonanywhere.com") in projects
    assert ("src", "/js/projectile.js") in projectile
    assert "Not a diagnostic tool." in neca and ("href", NECA_NOTES) in notes
    assert client.get("/css/refine.css").status_code == 200
    assert client.get("/js/projectile.js").status_code == 200
    assert client.get("/missing-page-portfolio-check").status_code == 404
