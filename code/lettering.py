"""Turns lines of text into outlines, because a picture on GitHub cannot load a font. Needs uharfbuzz and fonttools."""
import os

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

from crew import n

FONT = os.environ.get("ARCHIVO", "archivo.ttf")  # Archivo, variable, from fonts.google.com
_face = hb.Face(hb.Blob.from_file_path(FONT))


def outline(text, x, y, size, weight=850, width=125, align="left", track=-0.012):
    """The path of one line of text with its baseline at y, and how wide it is."""
    font = hb.Font(_face)
    font.set_variations({"wght": weight, "wdth": width})
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(font, buffer)
    k = size / _face.upem
    total = sum(p.x_advance for p in buffer.glyph_positions) * k + track * size * (len(text) - 1)
    at = x - {"left": 0, "middle": total / 2, "right": total}[align]
    pen = SVGPathPen(None, ntos=n)
    for info, place in zip(buffer.glyph_infos, buffer.glyph_positions):
        font.draw_glyph_with_pen(info.codepoint, TransformPen(pen, (k, 0, 0, -k, at + place.x_offset * k, y - place.y_offset * k)))
        at += place.x_advance * k + track * size
    return pen.getCommands(), total


def text(lines, x, y, size, colour="#fff", lead=1.08, **more):
    """One or more lines as a single shape."""
    lines = [lines] if isinstance(lines, str) else lines
    return f'<path fill="{colour}" d="{"".join(outline(line, x, y + i * size * lead, size, **more)[0] for i, line in enumerate(lines))}"/>'
