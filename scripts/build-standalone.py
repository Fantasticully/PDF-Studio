#!/usr/bin/env python3
"""
Build and validate pdf-studio-standalone.html from index.html, styles.css, and app.js.

Usage:
  python3 scripts/build-standalone.py          # Rebuild pdf-studio-standalone.html
  python3 scripts/build-standalone.py --check  # Validate DOM IDs & verify standalone is up to date
"""

import argparse
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def build_standalone_content(html: str, css: str, js: str) -> str:
    standalone = re.sub(
        r'<link rel="stylesheet" href="styles\.css(?:\?[^"]*)?" />',
        lambda _: f"<style>\n{css}\n  </style>",
        html,
    )
    standalone = re.sub(
        r'  <script src="app\.js(?:\?[^"]*)?" defer></script>\n',
        "",
        standalone,
    )
    standalone = standalone.replace("</body>", f"  <script>\n{js}\n  </script>\n</body>")
    return standalone


def main() -> int:
    parser = argparse.ArgumentParser(description="Build or validate the standalone PDF Studio HTML.")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Validate DOM IDs and check that pdf-studio-standalone.html matches the source files.",
    )
    args = parser.parse_args()

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    js = (ROOT / "app.js").read_text(encoding="utf-8")

    # Verify every document.getElementById(...) in app.js exists in index.html
    referenced_ids = set(re.findall(r"getElementById\('([^']+)'\)", js))
    html_ids = set(re.findall(r'id="([^"]+)"', html))
    missing = sorted(referenced_ids - html_ids)
    if missing:
        print(f"ERROR: Missing DOM IDs in index.html: {missing}", file=sys.stderr)
        return 1
    print(f"OK: Verified {len(referenced_ids)} DOM IDs in index.html.")

    expected = build_standalone_content(html, css, js)
    standalone_path = ROOT / "pdf-studio-standalone.html"

    if args.check:
        if not standalone_path.exists():
            print("ERROR: pdf-studio-standalone.html does not exist.", file=sys.stderr)
            return 1
        actual = standalone_path.read_text(encoding="utf-8")
        if actual != expected:
            print(
                "ERROR: pdf-studio-standalone.html is out of sync. Run `python3 scripts/build-standalone.py`.",
                file=sys.stderr,
            )
            return 1
        print("OK: pdf-studio-standalone.html is up to date.")
        return 0

    standalone_path.write_text(expected, encoding="utf-8")
    print(f"Built {standalone_path.name} ({len(expected):,} bytes).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
