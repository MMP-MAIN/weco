#!/usr/bin/env python3
"""Check first-party HTML links and assets without contacting external sites."""

from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
from subprocess import check_output
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = "https://wecocompany.com"
HOSTS = {"wecocompany.com", "www.wecocompany.com"}
# The portfolio overlay is a URL route handled by main.js, with no literal anchor.
VIRTUAL_FRAGMENTS = {(page, "portfolio") for page in ("index.html", "en.html", "vi.html")}


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.targets = set()
        self.links = []
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attributes):
        for name, value in attributes:
            if not value:
                continue
            if name == "id" or (tag == "a" and name == "name"):
                self.targets.add(value)
            if name in {"href", "src", "poster", "action"}:
                self.links.append((self.getpos()[0], value))
            elif name in {"srcset", "imagesrcset"} and not value.lstrip().startswith("data:"):
                for candidate in value.split(","):
                    if candidate.strip():
                        self.links.append((self.getpos()[0], candidate.split()[0]))
            elif name == "data-photos":
                for image in value.split("|"):
                    self.links.append((self.getpos()[0], image))


@lru_cache
def parse(path):
    return Page((ROOT / path).read_text(encoding="utf-8"))


def check():
    # Test the exact paths in Git for case-sensitive hosting, even on macOS.
    files = set(check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0"))
    documents = sorted(p for p in files if p.endswith(".html"))
    failures, count = set(), 0
    for source in documents:
        base = ORIGIN + "/" + source
        for line, value in parse(source).links:
            value = value.strip()
            if not value or value == "#":
                continue
            url = urlsplit(urljoin(base, value))
            if url.scheme not in {"http", "https"} or url.hostname not in HOSTS:
                continue
            count += 1
            path = unquote(url.path).lstrip("/")
            target = path if path in files else (path.rstrip("/") + "/index.html").lstrip("/")
            if target not in files:
                failures.add((source, line, value, "file not found"))
                continue
            fragment = unquote(url.fragment)
            if fragment and target.endswith(".html") and not fragment.startswith(":~:"):
                if (target, fragment) not in VIRTUAL_FRAGMENTS and fragment not in parse(target).targets:
                    failures.add((source, line, value, "anchor not found"))
    for source, line, value, problem in sorted(failures):
        print(f"{source}:{line}: {problem}: {value}")
    print(f"Checked {count} first-party references in {len(documents)} HTML files. {len(failures)} problems.")
    return bool(failures)


if __name__ == "__main__":
    raise SystemExit(check())
