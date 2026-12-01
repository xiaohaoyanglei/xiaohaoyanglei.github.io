"""Cut Noto Serif SC down to the Chinese characters this site uses.

    python scripts/subset-zh-font.py [path/to/NotoSerifSC-VF.ttf]

Run it after adding Chinese text with new characters; `npm run build` says when
that is needed (until then those characters show in the reader's own font). It
writes public/fonts/noto-serif-sc.woff2 and the list of characters it holds,
scripts/zh-font-characters.txt. Needs fontTools and brotli (pip install
fonttools brotli) and the variable Noto Serif SC, which Windows 11 ships and
https://fonts.google.com/noto/specimen/Noto+Serif+SC offers.
"""

import re
import sys
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "public" / "fonts" / "noto-serif-sc.woff2"
CHARACTERS = ROOT / "scripts" / "zh-font-characters.txt"
CANDIDATES = [
    Path("C:/Windows/Fonts/NotoSerifSC-VF.ttf"),
    Path.home() / "Library/Fonts/NotoSerifSC[wght].ttf",
    Path.home() / ".local/share/fonts/NotoSerifSC[wght].ttf",
    Path("/usr/share/fonts/truetype/noto/NotoSerifSC[wght].ttf"),
]
# Keep in step with the pattern in scripts/build-pages.mjs: Chinese characters and
# full-width forms, and the quotes, dashes and ellipses Chinese shares with English.
CHINESE = re.compile("[\u2014\u2018\u2019\u201c\u201d\u2026\u3001-\u303f\u3400-\u9fff\uff00-\uffef]")


def used_characters() -> set[str]:
    sources = [*ROOT.glob("app/**/*.ts"), *ROOT.glob("app/**/*.tsx")]
    return {char for source in sources for char in CHINESE.findall(source.read_text(encoding="utf-8"))}


def main() -> None:
    if len(sys.argv) > 1:
        source = Path(sys.argv[1])
    else:
        source = next((path for path in CANDIDATES if path.exists()), None)
    if source is None or not source.exists():
        raise SystemExit("Noto Serif SC not found; pass the path to its variable font (NotoSerifSC-VF.ttf).")

    font = TTFont(source)
    wanted = used_characters()
    cmap = font.getBestCmap()
    missing = sorted(char for char in wanted if ord(char) not in cmap)
    if missing:
        print("not in Noto Serif SC:", " ".join(missing))

    options = Options()
    options.layout_features = ["ccmp", "locl", "liga", "kern", "halt"]
    options.drop_tables += ["vhea", "vmtx", "BASE"]
    options.hinting = False
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    options.notdef_outline = True
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=[ord(char) for char in wanted if ord(char) in cmap])
    subsetter.subset(font)
    # Regular to bold is all the page uses.
    font = instancer.instantiateVariableFont(font, {"wght": (400, 700)})
    font.flavor = "woff2"
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    font.save(OUTPUT)

    held = sorted(wanted - set(missing))
    lines = ["".join(held[start : start + 60]) for start in range(0, len(held), 60)]
    CHARACTERS.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(held)} characters, {OUTPUT.stat().st_size / 1024:.0f} KB -> {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
