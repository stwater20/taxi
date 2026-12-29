"""Check resource links and outbound navigation in the self-contained meter."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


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
    "fares.html": "https://taxi.sectools.tw/fares.html",
    "museum.html": "https://taxi.sectools.tw/museum.html",
}

if __name__ == "__main__":
    for page, canonical in PAGES.items():
        parser = LinkCheck(canonical)
        parser.feed(Path(page).read_text(encoding="utf-8"))
        parser.close()
        print(f"{page}: resource links checked. All {parser.outbound} outbound links are referrer-safe.")

    import json
    import re
    import struct
    import xml.etree.ElementTree as ET
    locations = {elem.text for elem in ET.parse('sitemap.xml').findall(".//{*}loc")}
    assert locations == set(PAGES.values())
    for page, canonical in PAGES.items():
        source = Path(page).read_text()
        assert len(re.findall(r'<h1[ >]',source)) == 1
        assert source.count(f'<link rel="canonical" href="{canonical}">') == 1
        blocks = [json.loads(part.split("</script>")[0]) for part in source.split('<script type="application/ld+json">')[1:]]
        data = blocks[0]
        if page != "index.html":
            assert blocks[1]["@type"] == "BreadcrumbList"
            assert blocks[1]["itemListElement"][-1]["item"] == canonical
        assert f'name="twitter:image" content="{data["image"]}"' in source
        title = re.search(r'<title>(.*?)</title>', source)[1]
        assert f'property="og:title" content="{title}"' in source
        assert f'name="twitter:title" content="{title}"' in source
        assert 'name="description" content="' in source
        assert 'name="robots" content="max-image-preview:large"' in source
        assert data["url"] == canonical
        assert f'property="og:url" content="{canonical}"' in source
        assert f'property="og:image" content="{data["image"]}"' in source
        image = urlsplit(data["image"])
        assert image.scheme == "https" and image.netloc == "taxi.sectools.tw"
        assert re.fullmatch(r"/[a-z-]+[.]png", image.path)
        preview = Path(image.path[1:]).read_bytes()
        assert struct.unpack(">II",preview[16:24]) == (1200,630)
        if page == "index.html":
            assert "<title>計程車跳表模擬器 | SecTools.tw</title>" in source
        print(page, 'SEO checks passed.')
