#!/usr/bin/env python3
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import instagram_weekly_draft as draft
import instagram_weekly_publish as publisher


class FakeResponse:
    status = 200

    def __enter__(self):
        return self

    def __exit__(self, *_args):
        return False

    def read(self):
        return b'{"id":"container-123"}'


class InstagramWorkflowTests(unittest.TestCase):
    def test_brand_palette_matches_site_tokens(self):
        css = (ROOT / "src" / "pravi-redesign.css").read_text(encoding="utf-8")
        token_source = json.loads((ROOT / "tokens" / "pravi.tokens.json").read_text(encoding="utf-8"))
        expected = {
            "--pr-paper": ("color.surface.ivory", draft.BRAND_PALETTE["ivory"]),
            "--pr-paper-deep": ("color.surface.beige", draft.BRAND_PALETTE["beige"]),
            "--pr-yellow": ("color.brand.yellow", draft.BRAND_PALETTE["yellow"]),
            "--pr-ink": ("color.text.primary", draft.BRAND_PALETTE["charcoal"]),
            "--pr-muted": ("color.text.muted", draft.BRAND_PALETTE["muted"]),
        }
        for alias, (token_path, value) in expected.items():
            token = token_source
            for part in token_path.split("."):
                token = token[part]
            self.assertEqual(token["$value"]["hex"], value, token_path)
            self.assertIn(alias + ":var(--pravi-" + token_path.replace(".", "-") + ")", css)
        self.assertTrue(draft.LOGO_PATH.exists())
        self.assertNotIn("deep navy", draft.BRAND_PROMPT.lower())
        self.assertNotIn("muted gold", draft.BRAND_PROMPT.lower())

    def test_topics_prioritise_startup_compliance_and_virtual_cfo(self):
        topics = " ".join(title + " " + body for title, body, _points in draft.TOPICS).lower()
        self.assertIn("startup compliance", topics)
        self.assertIn("roc compliance", topics)
        self.assertIn("virtual cfo", topics)
        self.assertIn("due-diligence", topics)

    def test_approved_logo_is_overlaid_on_square_image(self):
        with tempfile.TemporaryDirectory() as temp:
            image_path = Path(temp) / "test.png"
            Image.new("RGB", (1024, 1024), "#FFFFFF").save(image_path)
            draft.apply_brand_lockup(image_path)
            with Image.open(image_path) as image:
                self.assertEqual(image.size, (1024, 1024))
                self.assertEqual(image.format, "PNG")
                self.assertEqual(image.convert("RGB").getpixel((10, 1023)), (252, 249, 241))

    def test_graph_api_uses_form_encoded_post_and_bearer_auth(self):
        captured = {}

        def fake_urlopen(request, timeout=60):
            captured["data"] = request.data
            captured["content_type"] = request.get_header("Content-type")
            captured["authorization"] = request.get_header("Authorization")
            return FakeResponse()

        with patch("urllib.request.urlopen", side_effect=fake_urlopen):
            result = publisher.request_json(
                "https://graph.facebook.com/v26.0/test/media_publish",
                method="POST",
                payload={"creation_id": "container-123"},
                token="not-a-real-token",
            )
        self.assertEqual(result["id"], "container-123")
        self.assertEqual(captured["data"], b"creation_id=container-123")
        self.assertEqual(captured["content_type"], "application/x-www-form-urlencoded")
        self.assertEqual(captured["authorization"], "Bearer not-a-real-token")

    def test_weekly_workflow_only_creates_review_artifacts(self):
        weekly = (ROOT / ".github" / "workflows" / "instagram-weekly.yml").read_text(encoding="utf-8")
        self.assertIn("instagram_weekly_draft.py", weekly)
        self.assertIn("pravi-instagram-review", weekly)
        self.assertNotIn("INSTAGRAM_ACCESS_TOKEN", weekly)
        self.assertNotIn("INSTAGRAM_USER_ID", weekly)
        self.assertNotIn("instagram_weekly_publish.py", weekly)

    def test_manual_workflow_requires_explicit_approval_and_run_id(self):
        workflow = (ROOT / ".github" / "workflows" / "instagram-publish-approved.yml").read_text(encoding="utf-8")
        self.assertIn("source_run_id:", workflow)
        self.assertIn("approval_confirmation:", workflow)
        self.assertIn("inputs.approval_confirmation == 'yes'", workflow)
        self.assertIn("instagram_weekly_publish.py", workflow)

    def test_publisher_isolated_from_website_main_branch(self):
        source = (ROOT / "scripts" / "instagram_weekly_publish.py").read_text(encoding="utf-8")
        self.assertEqual(publisher.API_VERSION, "v26.0")
        self.assertEqual(publisher.MEDIA_BRANCH, "instagram-media")
        self.assertIn('APPROVAL_CONFIRMATION', source)
        self.assertNotIn('"HEAD:main"', source)
        self.assertIn('"HEAD:" + MEDIA_BRANCH', source)


if __name__ == "__main__":
    unittest.main(verbosity=2)
