"""Unknown paths answer 404 (JSON under /api, the themed SPA page elsewhere); real client routes stay 200."""

import importlib

import pytest


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    import os

    dist = tmp_path_factory.mktemp("dist")
    (dist / "index.html").write_text("<!doctype html><title>spa</title>")
    (dist / "logo.svg").write_text("<svg/>")
    os.environ["PROBATE_DATA_DIR"] = str(tmp_path_factory.mktemp("nf"))
    from probate.common import config

    importlib.reload(config)
    from fastapi.testclient import TestClient

    from probate.courthouse import app as app_module

    importlib.reload(app_module)
    app_module.settings.web_dist = dist
    return TestClient(app_module.app)


@pytest.mark.parametrize("path", ["/", "/judges", "/start", "/trial", "/instincts", "/evidence"])
def test_real_routes_are_200(client, path):
    r = client.get(path)
    assert r.status_code == 200 and "spa" in r.text


def test_static_file_is_served(client):
    assert client.get("/logo.svg").status_code == 200


@pytest.mark.parametrize("path", ["/nope", "/judges/x", "/a/b/c", "/trial/abc", "/gen/999999", "/trial/0"])
def test_unknown_spa_paths_are_404_with_the_page(client, path):
    r = client.get(path)
    assert r.status_code == 404 and "spa" in r.text


@pytest.mark.parametrize("path", ["/api", "/api/nope", "/api/nope/deeper"])
def test_unknown_api_is_json_404(client, path):
    r = client.get(path)
    assert r.status_code == 404
    assert r.json() == {"detail": "Not found"}


@pytest.mark.parametrize(
    "path",
    ["/api/generations/999999", "/api/generations/0", "/api/trials/999999", "/api/generations/abc", "/api/trials/0"],
)
def test_missing_generation_ids_are_json_404(client, path):
    r = client.get(path)
    assert r.status_code == 404
    assert "detail" in r.json()
