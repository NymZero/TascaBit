# SPDX-License-Identifier: MIT
# Copyright (c) 2026 The TascaBit Authors
"""Build Pocket Bits from its seven-row pixel patterns with fontTools."""

from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ASSETS = Path(__file__).resolve().parents[1] / "dist/assets/bubble"
LICENSE = (ASSETS / "pocket-bits.LICENSE.txt").read_text(encoding="utf-8").strip()

# Each pair of hexadecimal digits is one scanline.
shapes = {
 'A':'0c1e33333f3333','B':'3e33333e33333e','C':'1e33303030331e','D':'3c36333333363c',
 'E':'3f30303e30303f','F':'3f30303e303030','G':'1f30303733331e','H':'3333333f333333',
 'I':'1e0c0c0c0c0c1e','J':'0f03030333331e','K':'33363c383c3633','L':'3030303030303f',
 'M':'63777f6b636363','N':'33333b3f373333','O':'1e33333333331e','P':'3e33333e303030',
 'Q':'1e33333337361d','R':'3e33333e3c3633','S':'1f30301e03033e','T':'3f0c0c0c0c0c0c',
 'U':'3333333333331e','V':'33333333331e0c','W':'6363636b7f7763','X':'33331e0c1e3333',
 'Y':'3333331e0c0c0c','Z':'3f03060c18303f','!':'0c0c0c0c0c000c',' ':'00000000000000',
 '0':'1e3333373b331e','1':'0c1c0c0c0c0c3f','2':'1e3303060c183f','3':'3e03031e03033e',
 '4':'060e1e363f0606','5':'3f303e0303331e','6':'0e18303e33331e','7':'3f3303060c0c0c',
 '8':'1e33331e33331e','9':'1e33331f03061c'
}


def build():
    font = FontBuilder(1000, isTTF=True)
    # Fixed OpenType timestamps for the original drawing and this metadata release.
    font.font["head"].created = 3881211279
    font.font["head"].modified = 3881241919

    glyphs = {".notdef": TTGlyphPen(None).glyph()}
    metrics = {".notdef": (700, 0)}
    mapping = {}
    for char, code in shapes.items():
        name = f"uni{ord(char):04X}"
        mapping[ord(char)] = name
        pen = TTGlyphPen(None)
        rows = bytes.fromhex(code)
        width = max(4, max(rows).bit_length())
        for y, row in enumerate(rows):
            for x in range(width):
                if row & (1 << (width - x - 1)):
                    left, bottom = x * 100, (6 - y) * 100
                    pen.moveTo((left, bottom))
                    pen.lineTo((left, bottom + 100))
                    pen.lineTo((left + 100, bottom + 100))
                    pen.lineTo((left + 100, bottom))
                    pen.closePath()
        glyphs[name] = pen.glyph()
        metrics[name] = ((width + 1) * 100, 0)

    font.setupGlyphOrder(list(glyphs))
    font.setupCharacterMap(mapping)
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=850, descent=-150)
    font.setupNameTable({
        "familyName": "Pocket Bits",
        "styleName": "Regular",
        "fullName": "Pocket Bits Regular",
        "psName": "PocketBits-Regular",
        "version": "Version 1.000",
        "uniqueFontIdentifier": "1.000;TascaBit;PocketBits-Regular",
        "copyright": next(line for line in LICENSE.splitlines() if line.startswith("Copyright ")),
        "licenseDescription": LICENSE,
        "licenseInfoURL": "https://opensource.org/license/mit",
    })
    # The MIT grant permits embedding without a preview/print restriction.
    font.setupOS2(fsType=0, sTypoAscender=850, sTypoDescender=-150,
                  usWinAscent=850, usWinDescent=150)
    font.setupPost()
    font.save(ASSETS / "pocket-bits.ttf")


if __name__ == "__main__":
    build()
