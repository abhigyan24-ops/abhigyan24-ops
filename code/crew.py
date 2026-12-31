"""The block world from my portfolio, drawn as SVG: letters made of blocks, four robots and the floor under them.

Only the standard library is used, so the game can draw its board inside a GitHub Action.
"""

ULTRA, NIGHT, INK, METAL = "#1b1e9c", "#11123f", "#11123f", "#aab0ee"

# Every block has a face, a side and an underside.
TONES = {
    "white": ("#ffffff", "#a7aef0", "#7c83d8"),
    "lemon": ("#ffcc00", "#b28c00", "#8c6e00"),
    "orange": ("#ff7a1a", "#b14f0a", "#8a3d07"),
    "sky": ("#62cbff", "#2c82b4", "#21668f"),
    "mint": ("#23d18b", "#13865a", "#0d6844"),
    "ink": ("#11123f", "#2b2f78", "#23265f"),
}

GLYPHS = {
    line.split()[0]: line.split()[1:]
    for line in """
A .####. ###### ##..## ##..## ###### ###### ##..## ##..##
B #####. ##..## ##..## #####. #####. ##..## ##..## #####.
G .##### ###### ##.... ##.... ##.### ##..## ###### .####.
H ##..## ##..## ##..## ###### ###### ##..## ##..## ##..##
I ###### ###### ..##.. ..##.. ..##.. ..##.. ###### ######
N ##..## ###.## ###.## ###### ###### ##.### ##.### ##..##
Y ##..## ##..## ##..## ###### .####. ..##.. ..##.. ..##..
1 ..##.. .###.. ####.. ..##.. ..##.. ..##.. ###### ######
2 .####. ###### ##..## ...##. ..##.. .##... ###### ######
3 #####. ###### ....## .####. .####. ....## ###### #####.
4 ##..## ##..## ##..## ###### ###### ....## ....## ....##
5 ###### ###### ##.... #####. ###### ....## ###### #####.
6 .####. ###### ##.... #####. ###### ##..## ###### .####.
7 ###### ###### ....## ...##. ..##.. ..##.. .##... .##...
""".strip().splitlines()
}


def n(value):
    """A number with at most one decimal, written as short as possible."""
    text = f"{value:.1f}".rstrip("0").rstrip(".")
    return "0" if text in ("-0", "") else text


def spell(word, x, y, cell):
    """Where every block of a word goes: its middle, its letter, row and column."""
    out = []
    for letter, ch in enumerate(word):
        for row, line in enumerate(GLYPHS[ch]):
            for col, mark in enumerate(line):
                if mark == "#":
                    out.append({"x": x + (letter * 7 + col + 0.5) * cell, "y": y + (row + 0.5) * cell,
                                "letter": letter, "row": row, "col": col})
    return out


def solid(cells, eye, tone="white", size=None, deep=0.03, tag=""):
    """Blocks standing together. All sides are painted before all faces, so they join into one shape.

    `eye` is the point everything recedes towards. `tag` adds class names, so a style can recolour the parts.
    """
    face, side, under = TONES[tone]
    walls = {side: [], under: []}
    faces = []
    for c in cells:
        x, y, h = c["x"], c["y"], (size or c["size"]) / 2
        ex, ey = (h if eye[0] >= x else -h), (h if eye[1] >= y else -h)
        for colour, a, b in ((side, (x + ex, y - h), (x + ex, y + h)), (under, (x - h, y + ey), (x + h, y + ey))):
            back = [(p[0] + (eye[0] - p[0]) * deep, p[1] + (eye[1] - p[1]) * deep) for p in (b, a)]
            walls[colour].append("M" + "L".join(f"{n(px)} {n(py)}" for px, py in (a, b, *back)) + "z")
        faces.append(f"M{n(x - h)} {n(y - h)}h{n(2 * h)}v{n(2 * h)}h{n(-2 * h)}z")
    names = [f' class="{tag}{part}"' if tag else "" for part in ("s", "u", "f")]
    return (f'<path{names[1]} fill="{under}" d="{"".join(walls[under])}"/>'
            f'<path{names[0]} fill="{side}" d="{"".join(walls[side])}"/>'
            f'<path{names[2]} fill="{face}" d="{"".join(faces)}"/>')


# ---- the robots: the head's middle is at (0, -6.5) and the feet end at 34 ----
FACES = {"Developer": ("#ffcc00", "#dba900"), "Fixer": ("#ff7a1a", "#d65f08"),
         "Tester": ("#62cbff", "#2f9fd8"), "Reviewer": ("#23d18b", "#14a56b")}


def _limb(d, width):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 2.5}"/>'
            f'<path d="{d}" fill="none" stroke="{METAL}" stroke-width="{width}"/>')


def _part(d, fill="none", stroke=INK, width=2):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'


TOOLS = {
    "Developer": _limb("M19 24l5-20", 3.5) + _part("M16 1l15 4-2 8-15-4z", "#fff"),
    "Fixer": _limb("M19 23l6-16", 4) + _part("M22-4a7 7 0 1 0 9 9l-5-1-3-3z", "#fff"),
    "Tester": _limb("M19 23l5-11", 4) + _part("M26-2a7 7 0 1 1-.1 0z", "#eaf8ff"),
    "Reviewer": _part("M16 4h12a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2z", "#fff")
    + _part("M18 14l3 4 6-8", stroke="#14a56b", width=2.6),
}


def robot(role, x, y, scale=1.5, look=(0, 0), swing=0, tilt=0, flip=False, body="", arm="", eyes="blink"):
    """A robot with its feet at (x, y). `body`, `arm` and `eyes` are class names for the parts that move."""
    face, shade = FACES[role]
    dx, dy = (-look[0] if flip else look[0]) * 2.2, look[1] * 2.4
    turn = f" rotate({tilt})" if tilt else ""
    mirror = " scale(-1 1)" if flip else ""
    return (
        f'<g transform="translate({n(x)} {n(y)}) scale({scale}){turn}{mirror}"><g class="{body}">'
        f'<g transform="translate(0 -34)" stroke-linejoin="round" stroke-linecap="round">'
        f'<g stroke="{INK}" stroke-width="2"><path d="M-1.5-22v-8h3v8" fill="{face}"/><circle cy="-31" r="3.5" fill="{face}"/>'
        f'<path d="M-9 27h7v7h-7zM2 27h7v7h-7z" fill="{METAL}"/>'
        f'<rect x="-12" y="8" width="24" height="20" rx="5" fill="{shade}"/>'
        f'<rect x="-18" y="-22" width="36" height="31" rx="9" fill="{face}"/></g>'
        f'<g transform="translate(0 -8)"><g class="{eyes}"><g fill="#fff"><ellipse cx="-7" rx="5" ry="5.5"/><ellipse cx="7" rx="5" ry="5.5"/></g>'
        f'<g fill="{INK}"><circle cx="{n(-7 + dx)}" cy="{n(dy)}" r="2.6"/><circle cx="{n(7 + dx)}" cy="{n(dy)}" r="2.6"/></g></g></g>'
        f'{_limb("M-12 13l-8 7", 3)}'
        f'<g transform="translate(12 13) rotate({swing})"><g class="{arm}"><g transform="translate(-12 -13)">{_limb("M12 13l9 3", 3)}{TOOLS[role]}</g></g></g>'
        f"</g></g></g>"
    )


def shadow(x, y, width, alpha=0.34):
    return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(width)}" ry="{n(width * 0.2)}" fill="#05063c" fill-opacity="{alpha}"/>'


def brackets(x, y, w, h, colour="#a9e4ff", arm=18, line=4.5):
    """Four corners round something that is being checked."""
    d = "".join(f"M{n(cx + sx * arm)} {n(cy)}H{n(cx)}V{n(cy + sy * arm)}"
                for cx, sx in ((x, 1), (x + w, -1)) for cy, sy in ((y, 1), (y + h, -1)))
    return f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{line}" stroke-linecap="round" stroke-linejoin="round"/>'


def tick(x, y, size, colour="#23d18b"):
    return (f'<path d="M{n(x - size)} {n(y)}l{n(size * 0.75)} {n(size * 0.75)} {n(size * 1.25)} {n(size * -1.5)}" fill="none" '
            f'stroke="{colour}" stroke-width="{n(size * 0.55)}" stroke-linecap="round" stroke-linejoin="round"/>')


def floor(width, height, top, eye, fill, line, gap=118):
    """A floor whose lines run towards the eye and fade before they reach the horizon."""
    deep = height - eye[1]
    rays = "".join(f"M{n(eye[0])} {n(eye[1])}L{n(eye[0] + i * gap)} {height}" for i in range(-30, 31))
    across = "".join(f"M0 {n(eye[1] + deep / z)}H{width}" for z in (1.18, 1.5, 1.95, 2.6, 3.6, 5.4) if eye[1] + deep / z > top)
    return (f'<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{n(top)}" y2="{n(top + deep * 0.62)}">'
            f'<stop stop-color="{line}" stop-opacity="0"/><stop offset=".16" stop-color="{line}" stop-opacity=".19"/><stop offset="1" stop-color="{line}"/></linearGradient>'
            f'<path fill="{fill}" d="M0 {n(top)}h{width}V{height}H0z"/>'
            f'<path d="{rays}{across}" fill="none" stroke="url(#fade)" stroke-width="1.6"/>'
            f'<path d="M0 {n(top)}h{width}" stroke="{line}" stroke-width="1.6"/>')


def town(width, y, cell, fill, light, seed=11, high=6):
    """A town of blocks along the horizon, barely lighter than the sky."""
    state = seed

    def rand():
        nonlocal state
        state = (state * 1103515245 + 12345) % 2147483648
        return state / 2147483648

    walls, lamps, x = [], [], -cell
    while x < width:
        wide, tall = 2 + int(rand() * 4), 1 + int(rand() * rand() * high * 1.6)
        for i in range(wide):
            for j in range(tall):
                bx, by = x + i * cell, y - (j + 1) * cell
                walls.append(f"M{n(bx)} {n(by)}h{cell - 1}v{cell - 1}h{1 - cell}z")
                if rand() < 0.16:
                    lamps.append(f"M{n(bx + cell * .32)} {n(by + cell * .32)}h{n(cell * .34)}v{n(cell * .34)}h{n(cell * -.34)}z")
        x += (wide + (1 if rand() < 0.5 else 0)) * cell
    return f'<path fill="{fill}" d="{"".join(walls)}"/><path fill="{light}" d="{"".join(lamps)}"/>'


# ---- movement ----
CALM = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}"
BLINK = ("@keyframes blink{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}"
         ".blink{animation:blink 4.6s infinite}")


def frames(name, length, steps):
    """CSS keyframes from (second, style) pairs, so a scene can be written like a script."""
    return f"@keyframes {name}{{" + "".join(f"{n2(100 * at / length)}%{{{style}}}" for at, style in steps) + "}"


def n2(value):
    return f"{value:.2f}".rstrip("0").rstrip(".") or "0"


def picture(width, height, body, style="", title="", radius=18):
    """The whole file. Corners are rounded inside the picture because GitHub shows images square."""
    clip = f'<clipPath id="card"><rect width="{width}" height="{height}" rx="{radius}"/></clipPath>' if radius else ""
    inner = f'<g clip-path="url(#card)">{body}</g>' if radius else body
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}" role="img">'
            f"<title>{title}</title><style>{BLINK}{style}{CALM}</style>{clip}{inner}</svg>\n")


# ---- small things that move about in the scenes ----
def loose(x, y, size, tone="white", depth=None, tag=""):
    """One block on its own, seen from the front with its side towards the lower right."""
    face, side, _ = TONES[tone]
    h, d = size / 2, depth or size * 0.2
    names = [f' class="{tag}{part}"' if tag else "" for part in ("s", "f")]
    return (f'<path{names[0]} fill="{side}" d="M{n(x + h)} {n(y - h)}l{n(d)} {n(d)}v{n(size)}h{n(-size)}l{n(-d)} {n(-d)}z"/>'
            f'<path{names[1]} fill="{face}" d="M{n(x - h)} {n(y - h)}h{n(size)}v{n(size)}h{n(-size)}z"/>')


def badge(x, y, good=True, r=17):
    """A round mark: a tick for yes, a cross for no."""
    mark = "M-7 0l5 5.5 9.5-11" if good else "M-6-6l12 12M6-6l-12 12"
    return (f'<g transform="translate({n(x)} {n(y)}) scale({n2(r / 17)})"><circle r="17" fill="{"#23d18b" if good else "#ff7a1a"}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="{mark}" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>')


class Reel:
    """A looping scene. Every moving part gets its own keyframes, written as (second, style) pairs."""

    def __init__(self, length):
        self.length, self.css = length, []

    def act(self, content, steps, rest=""):
        """`content` follows `steps`. `rest` is how it looks for people who switched animation off."""
        name = f"a{len(self.css)}"
        steps = [(0, steps[0][1])] * (steps[0][0] > 0) + steps + [(self.length, steps[-1][1])] * (steps[-1][0] < self.length)
        self.css.append(frames(name, self.length, steps) + f".{name}{{{rest}{';' if rest else ''}animation:{name} {self.length}s infinite}}")
        return f'<g class="{name}">{content}</g>'

    def show(self, content, spans, rest=0, fade=0.12):
        """Visible only during `spans`, a list of (from, until)."""
        steps = [(0, "opacity:0")]
        for start, end in spans:
            steps += [(max(start - fade, 0.001), "opacity:0"), (start, "opacity:1"), (end, "opacity:1"), (min(end + fade, self.length - 0.001), "opacity:0")]
        return self.act(content, steps, f"opacity:{rest}")

    def pop(self, content, x, y, spans, rest=1):
        """Springs up at (x, y) and shrinks away again."""
        steps = [(0, "transform:scale(0)")]
        for start, end in spans:
            steps += [(start, "transform:scale(0);animation-timing-function:ease-out"), (start + 0.18, "transform:scale(1.25)"), (start + 0.3, "transform:scale(.94)"),
                      (start + 0.4, "transform:none"), (end, "transform:none;animation-timing-function:ease-in"), (end + 0.18, "transform:scale(0)")]
        return f'<g transform="translate({n(x)} {n(y)})">{self.act(content, steps, "" if rest else "opacity:0")}</g>'

    def hop(self, content, path, rest, lift=46):
        """Jumps from point to point: `path` is (second, x, y), and `rest` is where it stays without animation."""
        across, up = [], []
        for (t0, x0, y0), (t1, x1, y1) in zip(path, path[1:]):
            across += [(t0, f"transform:translateX({n(x0 - rest[0])}px)")]
            up += [(t0, f"transform:translateY({n(y0 - rest[1])}px);animation-timing-function:ease-out")]
            if (x0, y0) != (x1, y1):
                up += [((t0 + t1) / 2, f"transform:translateY({n(min(y0, y1) - lift - rest[1])}px);animation-timing-function:ease-in")]
        t, x, y = path[-1]
        across, up = across + [(t, f"transform:translateX({n(x - rest[0])}px)")], up + [(t, f"transform:translateY({n(y - rest[1])}px)")]
        inner = self.act(content, up)
        return f'<g transform="translate({n(rest[0])} {n(rest[1])})">{self.linear(inner, across)}</g>'

    def linear(self, content, steps):
        out = self.act(content, steps)
        self.css[-1] = self.css[-1].replace("s infinite}", "s linear infinite}")
        return out

    def paint(self, tag, tones):
        """Recolours blocks drawn with `tag`: `tones` is (second, tone name)."""
        for part, which in (("f", 0), ("s", 1), ("u", 2)):
            steps = [(0, f"fill:{TONES[tones[0][1]][which]}")]
            for (at, tone), before in zip(tones[1:], tones):
                steps += [(at, f"fill:{TONES[before[1]][which]}"), (at + 0.15, f"fill:{TONES[tone][which]}")]
            steps.append((self.length, steps[-1][1]))
            self.css.append(frames(tag + part, self.length, steps) + f".{tag}{part}{{animation:{tag}{part} {self.length}s infinite}}")
