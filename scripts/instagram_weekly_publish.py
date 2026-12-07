#!/usr/bin/env python3
"""Publish a manually approved Instagram review artifact to Instagram."""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DRAFT_DIR = ROOT / "instagram-review"
MEDIA_BRANCH = "instagram-media"
API_VERSION = "v26.0"


def fail(message: str) -> None:
    print("ERROR: " + message, file=sys.stderr)
    raise SystemExit(1)


def git(*args: str) -> str:
    proc = subprocess.run(["git", *args], cwd=ROOT, text=True, capture_output=True)
    if proc.returncode:
        fail("git " + " ".join(args) + " failed: " + proc.stderr.strip())
    return proc.stdout.strip()


def request_json(url: str, *, method: str = "GET", payload: dict | None = None,
                 token: str | None = None, timeout: int = 60) -> dict:
    data = urllib.parse.urlencode(payload).encode("utf-8") if payload is not None else None
    headers = {
        "Accept": "application/json",
        "User-Agent": "PRAVI-Instagram-Approved-Publisher/2.0",
    }
    if payload is not None:
        headers["Content-Type"] = "application/x-www-form-urlencoded"
    if token:
        headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            result = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:1600]
        fail("Meta API request failed (" + str(exc.code) + "): " + detail)
    except urllib.error.URLError as exc:
        fail("Meta API network request failed: " + str(exc))
    if not isinstance(result, dict) or "error" in result:
        fail("Meta API returned an invalid or error response: " + str(result)[:1200])
    return result


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def load_ledger(path: Path, fallback: dict) -> dict:
    if path.exists():
        ledger = json.loads(path.read_text(encoding="utf-8"))
    else:
        ledger = fallback
    ledger.setdefault("published_dates", [])
    ledger.setdefault("posts", [])
    return ledger


def push_ledger(path: Path, ledger: dict, message: str) -> None:
    path.write_text(json.dumps(ledger, indent=2) + "\n", encoding="utf-8")
    git("add", path.relative_to(ROOT).as_posix())
    git("commit", "-m", message)
    git("push", "origin", "HEAD:" + MEDIA_BRANCH)


def main() -> None:
    if os.environ.get("APPROVAL_CONFIRMATION", "").lower() != "yes":
        fail("Publishing requires explicit manual approval_confirmation=yes.")
    token = os.environ.get("INSTAGRAM_ACCESS_TOKEN")
    ig_user = os.environ.get("INSTAGRAM_USER_ID")
    repo = os.environ.get("GITHUB_REPOSITORY")
    source_run_id = os.environ.get("SOURCE_RUN_ID")
    if not all((token, ig_user, repo, source_run_id)):
        fail("Missing Instagram token, Instagram user ID, repository or approved source run ID.")

    post_path = DRAFT_DIR / "post.json"
    if not post_path.exists():
        fail("Approved review artifact is missing post.json.")
    post = json.loads(post_path.read_text(encoding="utf-8"))
    if post.get("approval_required") is not True:
        fail("Review artifact does not carry an approval-required marker.")
    date_key = str(post.get("date_key", ""))
    try:
        datetime.strptime(date_key, "%Y-%m-%d")
    except ValueError:
        fail("Review artifact has an invalid date_key.")
    image_name = str(post.get("image_file", ""))
    if not image_name or Path(image_name).name != image_name or not image_name.lower().endswith(".png"):
        fail("Review artifact image filename is invalid.")
    image_path = DRAFT_DIR / image_name
    if not image_path.exists():
        fail("Approved image is missing from the review artifact.")
    image_bytes = image_path.read_bytes()
    if sha256(image_bytes) != post.get("image_sha256"):
        fail("Approved image SHA-256 does not match the review manifest.")
    with Image.open(image_path) as image:
        if image.format != "PNG" or image.size != (1024, 1024):
            fail("Approved image must be a 1024x1024 PNG.")
        image.verify()
    caption = str(post.get("caption", "")).strip()
    if not caption or len(caption) > 2200:
        fail("Instagram caption is empty or exceeds the 2,200-character limit.")

    legacy_ledger_path = ROOT / "assets" / "img" / "instagram" / "published-posts.json"
    legacy_ledger = json.loads(legacy_ledger_path.read_text(encoding="utf-8")) if legacy_ledger_path.exists() else {
        "published_dates": [], "posts": []
    }

    remote = subprocess.run(
        ["git", "ls-remote", "--heads", "origin", MEDIA_BRANCH],
        cwd=ROOT, text=True, capture_output=True
    )
    if remote.returncode:
        fail("Could not check the Instagram media branch: " + remote.stderr.strip())
    if remote.stdout.strip():
        git("fetch", "origin", MEDIA_BRANCH + ":refs/remotes/origin/" + MEDIA_BRANCH)
        git("checkout", "-B", MEDIA_BRANCH, "origin/" + MEDIA_BRANCH)
    else:
        git("checkout", "--orphan", MEDIA_BRANCH)
        git("rm", "-rf", ".")

    git("config", "user.name", "github-actions[bot]")
    git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com")

    # The approved artifact is already loaded in memory. Keep the media branch
    # limited to published images and its publication ledger, never site source.
    shutil.rmtree(DRAFT_DIR, ignore_errors=True)
    ledger_path = ROOT / "published-posts.json"
    ledger = load_ledger(ledger_path, legacy_ledger)
    ledger["published_dates"] = sorted(set(
        ledger.get("published_dates", []) + legacy_ledger.get("published_dates", [])
    ))
    existing = [
        item for item in ledger.get("posts", [])
        if item.get("date_key", item.get("date_utc")) == date_key
    ]
    if date_key in ledger["published_dates"] or existing:
        fail("A post is already published or pending for " + date_key + "; duplicate prevention blocked this run.")

    media_relative = Path("posts") / image_name
    media_path = ROOT / media_relative
    media_path.parent.mkdir(parents=True, exist_ok=True)
    if media_path.exists():
        if sha256(media_path.read_bytes()) != post["image_sha256"]:
            fail("A different image already exists for this date on the media branch.")
    else:
        media_path.write_bytes(image_bytes)
        git("add", media_relative.as_posix())
        git("commit", "-m", "instagram: approved PRAVI image " + date_key)
        git("push", "origin", "HEAD:" + MEDIA_BRANCH)

    image_url = "https://raw.githubusercontent.com/" + repo + "/" + MEDIA_BRANCH + "/" + media_relative.as_posix()
    for _ in range(12):
        try:
            req = urllib.request.Request(image_url, method="HEAD", headers={"User-Agent": "PRAVI-Instagram-Approved-Publisher/2.0"})
            with urllib.request.urlopen(req, timeout=20) as response:
                if response.status == 200:
                    break
        except Exception:
            pass
        time.sleep(3)
    else:
        fail("The approved image is not yet publicly reachable from the media branch.")

    container = request_json(
        "https://graph.facebook.com/" + API_VERSION + "/" + ig_user + "/media",
        method="POST",
        payload={"image_url": image_url, "caption": caption},
        token=token,
        timeout=90,
    )
    creation_id = container.get("id")
    if not creation_id:
        fail("Meta did not return an Instagram media container ID.")

    status_url = "https://graph.facebook.com/" + API_VERSION + "/" + creation_id + "?fields=status_code"
    finished = False
    for _ in range(18):
        status = request_json(status_url, token=token, timeout=30)
        status_code = status.get("status_code")
        if status_code == "FINISHED":
            finished = True
            break
        if status_code in ("ERROR", "EXPIRED"):
            fail("Instagram media container entered status " + str(status_code) + ".")
        time.sleep(5)
    if not finished:
        fail("Instagram media container did not reach FINISHED status; no post was published.")

    pending = {
        "date_key": date_key,
        "status": "pending",
        "topic": post.get("topic", ""),
        "media_path": media_relative.as_posix(),
        "creation_id": creation_id,
        "source_run_id": source_run_id,
        "approval_run_id": os.environ.get("GITHUB_RUN_ID", ""),
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
    }
    ledger.setdefault("posts", []).append(pending)
    push_ledger(ledger_path, ledger, "instagram: reserve approved post " + date_key)

    published = request_json(
        "https://graph.facebook.com/" + API_VERSION + "/" + ig_user + "/media_publish",
        method="POST",
        payload={"creation_id": creation_id},
        token=token,
        timeout=90,
    )
    media_id = published.get("id")
    if not media_id:
        fail("Meta did not confirm a published media ID; the ledger remains pending to prevent duplicates.")

    pending["status"] = "published"
    pending["media_id"] = media_id
    pending["published_at_utc"] = datetime.now(timezone.utc).isoformat()
    ledger["published_dates"] = sorted(set(ledger.get("published_dates", []) + [date_key]))
    push_ledger(ledger_path, ledger, "instagram: record published post " + date_key)

    print(json.dumps({
        "status": "published",
        "topic": post.get("topic"),
        "media_id": media_id,
        "image_url": image_url,
        "source_run_id": source_run_id,
        "media_branch": MEDIA_BRANCH,
        "note": "Published only after manual workflow approval; the website main branch was not modified."
    }, indent=2))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        fail(str(exc))
