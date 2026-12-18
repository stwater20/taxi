"""Check resource links and outbound navigation in the self-contained meter."""
from html.parser import HTMLParser
from pathlib import Path


class LinkCheck(HTMLParser):
    def __init__(self, canonical):
        super().__init__()
        self.canonical = canonical
        self.outbound = 0

    def handle_starttag(self, tag, attrs):
        if tag not in ("a", "link"):
            return
        attributes = dict(attrs)
        href = (attributes.get("href") or "").strip()
        rel = set((attributes.get("rel") or "").lower().split())
        if not href.lower().startswith(("http://", "https://", "//")):
            return
        if tag == "link":
            # 本站 canonical 只標示此頁的標準網址，不載入外部資源。
            if rel == {"canonical"} and href == self.canonical:
                return
            raise ValueError(f"Line {self.getpos()[0]}: external resource link: {href}")
        if not {"noopener", "noreferrer"} <= rel:
            raise ValueError(f"Line {self.getpos()[0]}: missing noopener or noreferrer: {href}")
        self.outbound += 1


# 每一頁只允許指向自己的 canonical
PAGES = {
    "index.html": "https://taxi.sectools.tw/",
    "museum.html": "https://taxi.sectools.tw/museum.html",
}

if __name__ == "__main__":
    for page, canonical in PAGES.items():
        parser = LinkCheck(canonical)
        parser.feed(Path(page).read_text(encoding="utf-8"))
        parser.close()
        print(f"{page}: resource links checked. All {parser.outbound} outbound links are referrer-safe.")
