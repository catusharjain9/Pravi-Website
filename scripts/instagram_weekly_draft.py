#!/usr/bin/env python3
"""Generate a branded PRAVI Instagram review pack. This script never publishes."""
from __future__ import annotations

import base64
import hashlib
import json
import os
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "instagram-review"
LOGO_PATH = ROOT / "assets" / "img" / "pravi-approved-lockup.webp"
API_URL = "https://api.openai.com/v1/images/generations"
BRAND_PALETTE = {
    "ivory": "#FCF9F1",
    "beige": "#FFF7E1",
    "yellow": "#F6D365",
    "pale_yellow": "#FCEFC4",
    "charcoal": "#1F2A2E",
    "muted": "#59615F",
}
BRAND_PROMPT = """Create a premium square Instagram editorial infographic for PRAVI Business Advisors LLP.
Use ONLY this visual palette: warm ivory #FCF9F1, warm beige #FFF7E1,
signature yellow #F6D365, pale yellow #FCEFC4, charcoal #1F2A2E and muted charcoal #59615F.
Use clean Poppins-inspired typography,
generous whitespace, clear hierarchy, editorial startup-business design and
simple finance/compliance illustrations. Use only the listed charcoal tone; do not add blue hues or corporate gradients,
metallic gold, stock-photo collages, people, fake testimonials, fake client logos,
invented contact details, QR codes or guaranteed outcomes. Keep the composition
minimal, legible and high contrast. Use the exact headline and supporting points
supplied below. Leave a clean 130-pixel horizontal footer band at the bottom for
the approved PRAVI logo to be overlaid after image generation. 1024x1024 square feed design."""

TOPICS = [
    (
        "Startup compliance starts before incorporation",
        "The right entity structure, founder responsibilities and records create a stronger starting point. Plan the compliance calendar alongside the business model—not after the first filing deadline.",
        "Entity choice | Founder roles | Records | Compliance ownership",
    ),
    (
        "ROC compliance is an operating discipline",
        "Company and LLP obligations are recurring responsibilities. Maintain a reliable calendar, statutory records, meeting documentation and clear ownership for every filing.",
        "Calendar | Registers | Minutes | Filing evidence",
    ),
    (
        "Founder records are due-diligence assets",
        "Investor and lender reviews become easier when corporate records, contracts, accounting data, tax records and ownership information are organised and reconcilable.",
        "Corporate records | Cap table | Contracts | Financial statements",
    ),
    (
        "Virtual CFO means visibility before decisions",
        "A useful finance function connects cash forecasts, budgets, monthly MIS, working capital and management actions—not just a monthly set of numbers.",
        "13-week cash flow | Budget | MIS | Action review",
    ),
    (
        "Build a disciplined monthly finance close",
        "Timely bank reconciliations, ledger reviews, receivable and payable ageing, tax reconciliations and variance explanations make monthly reporting more dependable.",
        "Close calendar | Reconciliations | Variances | MIS",
    ),
    (
        "Compliance ownership prevents last-minute gaps",
        "Every recurring obligation needs an owner, due date, evidence trail and review status. A shared process is more dependable than relying on memory.",
        "Owner | Due date | Evidence | Review",
    ),
    (
        "Investor readiness begins with reliable records",
        "A business should be able to explain its revenue, cash position, liabilities, ownership, statutory records and key assumptions with consistent supporting evidence.",
        "Books | Cash | Ownership | Governance",
    ),
    (
        "GST is one part of finance control",
        "Books-to-portal reconciliation, input tax credit review and documented follow-up help keep GST information connected to the accounting records.",
        "Books | 2B | 3B | Exception follow-up",
    ),
]

HASHTAGS = (
    "#PRAVIBusinessAdvisors #StartupCompliance #ROCCompliance "
    "#VirtualCFO #StartupIndia #BusinessAdvisory"
)


def request_image(api_key: str, prompt: str) -> bytes:
    import urllib.parse

    payload = json.dumps({
        "model": "gpt-image-1",
        "prompt": prompt,
        "size": "1024x1024",
        "quality": "high",
        "output_format": "png",
    }).encode("utf-8")
    req = urllib.request.Request(
        API_URL,
        data=payload,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "PRAVI-Instagram-Draft/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as response:
            result = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:1600]
        raise RuntimeError(f"OpenAI image request failed ({exc.code}): {detail}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"OpenAI image request failed: {exc}") from exc
    data = result.get("data") or []
    if not data or not data[0].get("b64_json"):
        raise RuntimeError("Image generation returned no image bytes.")
    return base64.b64decode(data[0]["b64_json"])


def apply_brand_lockup(image_path: Path) -> None:
    if not LOGO_PATH.exists():
        raise RuntimeError("Approved PRAVI logo lockup is missing.")
    image = Image.open(image_path).convert("RGBA")
    if image.size != (1024, 1024):
        image = image.resize((1024, 1024), Image.Resampling.LANCZOS)

    footer_height = 130
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 1024 - footer_height, 1024, 1024), fill=BRAND_PALETTE["ivory"])

    logo = Image.open(LOGO_PATH).convert("RGBA")
    bounds = logo.getbbox()
    if bounds:
        logo = logo.crop(bounds)
    logo.thumbnail((390, 96), Image.Resampling.LANCZOS)
    logo_y = 1024 - footer_height + (footer_height - logo.height) // 2
    image.alpha_composite(logo, (48, logo_y))

    font_path = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    font = ImageFont.truetype(str(font_path), 18) if font_path.exists() else ImageFont.load_default()
    draw = ImageDraw.Draw(image)
    draw.text(
        (480, logo_y + 34),
        "Startup Compliance  •  Virtual CFO  •  Finance Control",
        fill=BRAND_PALETTE["charcoal"],
        font=font,
    )
    image.convert("RGB").save(image_path, format="PNG", optimize=True)


def main() -> None:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is required to generate the weekly review pack.")

    local_date = datetime.now(ZoneInfo("Asia/Kolkata")).date()
    date_key = local_date.isoformat()
    title, body, visual_points = TOPICS[local_date.isocalendar().week % len(TOPICS)]
    prompt = (
        f"{BRAND_PROMPT}\n"
        f"Exact headline: {title}.\n"
        f"Exact supporting copy: {body}\n"
        f"Supporting visual labels: {visual_points}\n"
        "Avoid adding any statutory due dates, section numbers, legal conclusions, "
        "quantified promises or claims that are not included above."
    )
    OUTPUT.mkdir(parents=True, exist_ok=True)
    image_name = f"pravi-instagram-{date_key}.png"
    image_path = OUTPUT / image_name
    image_path.write_bytes(request_image(api_key, prompt))
    apply_brand_lockup(image_path)

    caption = f"{body}\n\nFor structured startup compliance and finance control, connect with PRAVI.\n\n{HASHTAGS}"
    post = {
        "date_key": date_key,
        "topic": title,
        "caption": caption,
        "image_file": image_name,
        "image_sha256": hashlib.sha256(image_path.read_bytes()).hexdigest(),
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
        "brand_palette": BRAND_PALETTE,
        "approval_required": True,
    }
    (OUTPUT / "post.json").write_text(json.dumps(post, indent=2) + "\n", encoding="utf-8")
    review = (
        "# PRAVI Instagram — weekly review pack\n\n"
        f"**Date:** {date_key} (Asia/Kolkata)\n\n"
        f"**Topic:** {title}\n\n"
        f"**Image:** {image_name}\n\n"
        "## Caption\n\n"
        f"{caption}\n\n"
        "## Approval\n\n"
        "This is a draft only. Check every visual word, compliance statement, brand element and caption. "
        "Only after approval should the manual **Publish approved PRAVI Instagram post** workflow be run "
        "with this workflow run ID and approval confirmation set to Yes.\n"
    )
    (OUTPUT / "REVIEW.md").write_text(review, encoding="utf-8")
    print(json.dumps({
        "status": "draft_ready",
        "date_key": date_key,
        "topic": title,
        "image": image_name,
        "approval_required": True,
        "published": False,
    }, indent=2))


if __name__ == "__main__":
    main()
