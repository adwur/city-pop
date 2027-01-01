#!/usr/bin/env python3
"""Build 100% SIL OFL local WOFF2 typography subsets for City Pop 唱片档案."""
from __future__ import annotations

import json
import os
import re
import shutil
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OUT_FONTS = REPO / "ui" / "fonts"

DEFAULT_SCRATCH = Path(
    os.environ.get(
        "CITYPOP_FONT_SCRATCH",
        r"C:\Users\GJH x\.gemini\antigravity\brain\56a1b163-6a98-4130-b795-076084efab8a\scratch",
    )
)
if (DEFAULT_SCRATCH / "pypkgs").exists():
    sys.path.insert(0, str(DEFAULT_SCRATCH / "pypkgs"))

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.subset import Subsetter, Options

SRC_FONTS = Path(os.environ.get("CITYPOP_FONT_SRC", str(DEFAULT_SCRATCH / "fonts")))
TMP = DEFAULT_SCRATCH / "fonts_tmp"
TMP.mkdir(parents=True, exist_ok=True)


def to_unicode_range(codepoints: list[int]) -> str:
    if not codepoints:
        return ""
    pts = sorted(set(codepoints))
    ranges: list[str] = []
    start = prev = pts[0]
    for cp in pts[1:]:
        if cp == prev + 1:
            prev = cp
        else:
            ranges.append(f"U+{start:X}" if start == prev else f"U+{start:X}-{prev:X}")
            start = prev = cp
    ranges.append(f"U+{start:X}" if start == prev else f"U+{start:X}-{prev:X}")
    return ", ".join(ranges)


def subset_to_woff2(
    src_path: Path,
    out_path: Path,
    unicodes: list[int],
    *,
    axes: dict[str, tuple[float, float] | float] | None = None,
    layout_features: list[str] | None = None,
) -> list[int]:
    font = TTFont(str(src_path))
    if axes and "fvar" in font:
        font = instancer.instantiateVariableFont(font, axes, inplace=True)

    cmap = font.getBestCmap() or {}
    present = sorted(cp for cp in set(unicodes) if cp in cmap)

    opts = Options()
    opts.flavor = "woff2"
    opts.desubroutinize = False
    opts.hinting = True
    opts.drop_tables += ["DSIG"]
    if layout_features is not None:
        opts.layout_features = layout_features
    else:
        opts.layout_features = ["kern", "liga", "calt", "lnum", "tnum", "palt"]

    subsetter = Subsetter(options=opts)
    subsetter.populate(unicodes=present)
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(str(out_path))
    font.close()
    return present


def latin_codepoints() -> list[int]:
    pts: set[int] = set()
    for lo, hi in [
        (0x0020, 0x007E),  # Basic Latin
        (0x00A0, 0x00FF),  # Latin-1 Supplement
        (0x0100, 0x017F),  # Latin Extended-A
        (0x2010, 0x2027),  # Hyphens, dashes, quotes, bullets
        (0x2030, 0x2033),  # Primes
        (0x2190, 0x2199),  # Arrows
        (0x2212, 0x2212),  # Minus sign
    ]:
        pts.update(range(lo, hi + 1))
    return sorted(pts)


def is_cjk_or_kana_or_jp_punct(cp: int) -> bool:
    return (
        0x3000 <= cp <= 0x303F  # CJK Symbols and Punctuation (《》「」、。)
        or 0x3040 <= cp <= 0x309F  # Hiragana
        or 0x30A0 <= cp <= 0x30FF  # Katakana
        or 0x3400 <= cp <= 0x4DBF  # CJK Ext A
        or 0x4E00 <= cp <= 0x9FFF  # CJK Unified Ideographs
        or 0xFF01 <= cp <= 0xFF5E  # Fullwidth ASCII / punctuation
    )


def collect_project_cjk_chars() -> tuple[list[int], list[int]]:
    """Collect (all_serif_cjk_codepoints, ja_title_codepoints) across the entire codebase."""
    source_files = [REPO / "ui" / "index.html", *sorted((REPO / "src").rglob("*.ts"))]
    all_cjk: set[int] = set()
    ja_cjk: set[int] = set()

    for path in source_files:
        text = path.read_text(encoding="utf-8")
        for ch in text:
            cp = ord(ch)
            if is_cjk_or_kana_or_jp_punct(cp):
                all_cjk.add(cp)
                if 0x3040 <= cp <= 0x30FF or cp in (0x3000, 0x3001, 0x3002, 0x300A, 0x300B, 0x300C, 0x300D, 0x30FB, 0x30FC):
                    ja_cjk.add(cp)

    atlas_json = REPO / "research" / "data" / "atlas-data.json"
    if atlas_json.exists():
        data = json.loads(atlas_json.read_text(encoding="utf-8"))
        for node in data.get("nodes", []):
            for field in ("ja", "zh"):
                val = node.get(field) or ""
                for ch in val:
                    cp = ord(ch)
                    if is_cjk_or_kana_or_jp_punct(cp):
                        all_cjk.add(cp)
                        if field == "ja":
                            ja_cjk.add(cp)

    trails_text = (REPO / "src" / "trails.ts").read_text(encoding="utf-8")
    for pattern in (r"[《「]([^》」]{1,64})[》」]", r"title:\s*'([^']{1,64})'"):
        for m in re.finditer(pattern, trails_text):
            chunk = m.group(1)
            if any(0x3040 <= ord(c) <= 0x30FF for c in chunk):
                for ch in chunk:
                    cp = ord(ch)
                    if is_cjk_or_kana_or_jp_punct(cp):
                        ja_cjk.add(cp)

    return sorted(all_cjk), sorted(ja_cjk)


def read_woff2_codepoints(path: Path) -> list[int]:
    font = TTFont(str(path))
    cmap = font.getBestCmap() or {}
    font.close()
    return sorted(cp for cp in cmap.keys() if cp >= 0x20)


def main() -> None:
    latin = latin_codepoints()
    all_cjk, ja_cjk = collect_project_cjk_chars()
    print(f"Collected {len(all_cjk)} unique CJK/Kana/punct codepoints, {len(ja_cjk)} JA-title codepoints.")

    pjs_present = subset_to_woff2(
        SRC_FONTS / "PlusJakartaSans.ttf",
        OUT_FONTS / "plus-jakarta-sans-latin.woff2",
        latin,
        axes={"wght": (400, 800)},
        layout_features=["kern", "liga", "tnum", "lnum"],
    )
    print("plus-jakarta-sans-latin.woff2:", (OUT_FONTS / "plus-jakarta-sans-latin.woff2").stat().st_size, "bytes")

    nr_roman = subset_to_woff2(
        SRC_FONTS / "Newsreader.ttf",
        OUT_FONTS / "newsreader-latin.woff2",
        latin,
        axes={"opsz": 24, "wght": (400, 650)},
        layout_features=["kern", "liga", "lnum", "tnum"],
    )
    nr_italic = subset_to_woff2(
        SRC_FONTS / "Newsreader-Italic.ttf",
        OUT_FONTS / "newsreader-italic.woff2",
        latin,
        axes={"opsz": 20, "wght": 450},
        layout_features=["kern", "liga", "lnum", "tnum"],
    )
    print("newsreader-latin.woff2:", (OUT_FONTS / "newsreader-latin.woff2").stat().st_size, "bytes")
    print("newsreader-italic.woff2:", (OUT_FONTS / "newsreader-italic.woff2").stat().st_size, "bytes")

    ja_present = subset_to_woff2(
        SRC_FONTS / "ShipporiMincho-Medium.ttf",
        OUT_FONTS / "shippori-mincho-ja.woff2",
        ja_cjk,
        layout_features=["kern", "palt", "vert"],
    )
    print(f"shippori-mincho-ja.woff2: {(OUT_FONTS / 'shippori-mincho-ja.woff2').stat().st_size} bytes ({len(ja_present)}/{len(ja_cjk)} glyphs)")

    noto_src = SRC_FONTS / "NotoSerifSC-VF.ttf"
    noto_medium_ttf = TMP / "NotoSerifSC-w520.ttf"
    if not noto_medium_ttf.exists():
        print("Instantiating NotoSerifSC-VF.ttf at wght=520...")
        vf = TTFont(str(noto_src))
        instancer.instantiateVariableFont(vf, {"wght": 520}, inplace=True)
        vf.save(str(noto_medium_ttf))
        vf.close()

    check_font = TTFont(str(noto_medium_ttf))
    noto_cmap = check_font.getBestCmap() or {}
    check_font.close()
    missing = [cp for cp in all_cjk if cp not in noto_cmap]
    if missing:
        print("WARNING missing in NotoSerifSC:", [f"U+{cp:04X} ({chr(cp)})" for cp in missing])
    covered = [cp for cp in all_cjk if cp in noto_cmap]

    chunk_count = 3
    chunk_size = (len(covered) + chunk_count - 1) // chunk_count
    chunk_names = ["a", "b", "c"]
    noto_ranges: list[tuple[str, str]] = []
    for idx, suffix in enumerate(chunk_names):
        slice_pts = covered[idx * chunk_size : (idx + 1) * chunk_size]
        out_name = f"noto-serif-sc-medium-{suffix}"
        present = subset_to_woff2(
            noto_medium_ttf,
            OUT_FONTS / f"{out_name}.woff2",
            slice_pts,
            layout_features=["kern", "palt"],
        )
        size = (OUT_FONTS / f"{out_name}.woff2").stat().st_size
        print(f"{out_name}.woff2: {size} bytes ({len(present)} glyphs)")
        noto_ranges.append((out_name, to_unicode_range(present)))

    for ofl_name in [
        "plus-jakarta-sans-OFL.txt",
        "newsreader-OFL.txt",
        "shippori-mincho-OFL.txt",
        "noto-serif-sc-OFL.txt",
    ]:
        src_ofl = SRC_FONTS / ofl_name
        if src_ofl.exists():
            shutil.copyfile(src_ofl, OUT_FONTS / ofl_name)

    mono_pts = read_woff2_codepoints(OUT_FONTS / "ibm-plex-mono-regular.woff2")
    mono_ur = to_unicode_range(mono_pts)
    pjs_ur = to_unicode_range(pjs_present)
    nr_ur = to_unicode_range(nr_roman)
    nri_ur = to_unicode_range(nr_italic)
    ja_ur = to_unicode_range(ja_present)

    css_lines = [
        "/* Editorial Typography Stack — 100% local SIL OFL 1.1 WOFF2 (zero runtime network) */",
        "@font-face {",
        '  font-family: "FM Display";',
        '  src: url("__FONT_plus-jakarta-sans-latin__") format("woff2");',
        "  font-style: normal;",
        "  font-weight: 400 800;",
        "  font-display: swap;",
        f"  unicode-range: {pjs_ur};",
        "}",
        "@font-face {",
        '  font-family: "FM Sans";',
        '  src: url("__FONT_plus-jakarta-sans-latin__") format("woff2");',
        "  font-style: normal;",
        "  font-weight: 400 700;",
        "  font-display: swap;",
        "  size-adjust: 97%;",
        f"  unicode-range: {pjs_ur};",
        "}",
        "@font-face {",
        '  font-family: "FM Editorial Serif";',
        '  src: url("__FONT_newsreader-latin__") format("woff2");',
        "  font-style: normal;",
        "  font-weight: 400 700;",
        "  font-display: swap;",
        f"  unicode-range: {nr_ur};",
        "}",
        "@font-face {",
        '  font-family: "FM Editorial Serif";',
        '  src: url("__FONT_newsreader-italic__") format("woff2");',
        "  font-style: italic;",
        "  font-weight: 400 600;",
        "  font-display: swap;",
        f"  unicode-range: {nri_ur};",
        "}",
        "@font-face {",
        '  font-family: "FM Japanese Serif";',
        '  src: url("__FONT_shippori-mincho-ja__") format("woff2");',
        "  font-style: normal;",
        "  font-weight: 400 700;",
        "  font-display: swap;",
        "  size-adjust: 95%;",
        f"  unicode-range: {ja_ur};",
        "}",
    ]
    for out_name, ur in noto_ranges:
        css_lines.extend([
            "@font-face {",
            '  font-family: "FM Editorial Serif";',
            f'  src: url("__FONT_{out_name}__") format("woff2");',
            "  font-style: normal;",
            "  font-weight: 400 700;",
            "  font-display: swap;",
            "  size-adjust: 94%;",
            f"  unicode-range: {ur};",
            "}",
        ])

    css_lines.extend([
        "@font-face {",
        '  font-family: "FM Mono";',
        '  src: url("__FONT_ibm-plex-mono-regular__") format("woff2");',
        "  font-style: normal;",
        "  font-weight: 400;",
        "  font-display: swap;",
        f"  unicode-range: {mono_ur};",
        "}",
        "@font-face {",
        '  font-family: "FM Mono";',
        '  src: url("__FONT_ibm-plex-mono-medium__") format("woff2");',
        "  font-style: normal;",
        "  font-weight: 500 600;",
        "  font-display: swap;",
        f"  unicode-range: {mono_ur};",
        "}",
        ":root {",
        '  --atlas-display-font: "FM Display", "Plus Jakarta Sans", system-ui, sans-serif;',
        '  --atlas-title-font: "FM Editorial Serif", "Hiragino Mincho ProN", "Yu Mincho", "Songti SC", "Noto Serif CJK SC", Georgia, serif;',
        '  --atlas-ja-font: "FM Japanese Serif", "FM Editorial Serif", "Hiragino Mincho ProN", "Yu Mincho", serif;',
        '  --atlas-sans-font: "FM Sans", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif;',
        '  --atlas-mono-font: "FM Mono", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei UI", "Microsoft YaHei", ui-monospace, "SFMono-Regular", Consolas, monospace;',
        "}",
        "",
    ])

    (OUT_FONTS / "title-fonts.css").write_text("\n".join(css_lines), encoding="utf-8", newline="\n")
    print("Wrote ui/fonts/title-fonts.css cleanly. Missing CJK glyphs:", len(missing))


if __name__ == "__main__":
    main()
