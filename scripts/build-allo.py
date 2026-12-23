"""Build app/fonts/allo-sharp.woff2 from an Allo release.

    python scripts/build-allo.py <checkout of github.com/joshpuckett/allo>

Needs fonttools and brotli. Built with Allo 1.2.5: roundness pinned at 0 (the
sharpest), weight 400-600, optical size kept, Latin only.
"""

import io
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

OUT = Path(__file__).resolve().parents[1] / "app" / "fonts" / "allo-sharp.woff2"
UNICODES = [*range(0x20, 0x7F), *range(0xA0, 0x180), *range(0x2000, 0x2070), 0x20AC, 0x2122, *range(0x2190, 0x219A), 0x2212, 0xD7]

font = TTFont(Path(sys.argv[1]) / "fonts" / "variable" / "AlloVariable.ttf")
font = instantiateVariableFont(font, {"ROND": 0, "wght": (400, 600)})
# The subsetter fails on the instancer's lazy gvar; a round trip loads it.
buffer = io.BytesIO()
font.save(buffer)
font = TTFont(io.BytesIO(buffer.getvalue()))

options = subset.Options(layout_features=["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "tnum", "case"], notdef_outline=True)
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=UNICODES)
subsetter.subset(font)
font.flavor = "woff2"
font.save(OUT)
print(OUT.name, OUT.stat().st_size // 1024, "KB")
