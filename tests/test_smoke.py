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
