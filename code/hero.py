"""The first picture: the crew builds my name, loses a few blocks, and repairs it."""
import random

from crew import (GLYPHS, ULTRA, brackets, floor, frames, n, picture, robot, shadow, solid, spell, tick, town)
from lettering import text

LOOP, START = 15, 3.4  # seconds in one round of the story, and when the first round begins

WIDE = dict(
    size=(1200, 470), cell=19, rows=[("ABHIGYAN", 77.5, 230)], horizon=290, headline=(["I build software that decides."], 78, 88, 44),
    gap=(7, range(0, 3), (4, 5)), lean=(2, range(0, 3), (0, 1)), developer=(1122, 138), reviewer=(934, 230), fixer=(290, 230),
    tester=(985, 455), away=(230, -40), tick=(1012, 172), cell_town=15, spill=(1.6, -34, 22),
)
TALL = dict(
    size=(720, 800), cell=24, rows=[("ABHI", 36, 292), ("GYAN", 36, 516)], horizon=560, headline=(["I build software", "that decides."], 36, 92, 62),
    gap=(3, range(0, 2), (4, 5)), lean=(1, range(0, 3), (0, 1)), developer=(640, 238), reviewer=(492, 292), fixer=(140, 292),
    tester=(560, 784), away=(180, -40), tick=(574, 226), cell_town=20, spill=(1.1, -60, -14),
)


def hero(o):
    (W, H), cell, hz = o["size"], o["cell"], o["horizon"]
    eye, size, rnd = (W / 2, hz), cell - 2, random.Random(4)
    blocks, before = [], 0
    for word, x, y in o["rows"]:
        for b in spell(word, x, y, cell):
            blocks.append({**b, "letter": b["letter"] + before, "size": size})
        before += len(word)
    ground = o["rows"][-1][2] + 8 * cell
    turn = lambda letter: (letter + len(o["rows"][0][0])) % before  # the lowest row of letters is built first

    def part(which):
        letter, rows, cols = o[which]
        return [b for b in blocks if b["letter"] == letter and b["row"] in rows and b["col"] in cols]

    gap, lean = part("gap"), part("lean")
    rest = [b for b in blocks if b not in gap and b not in lean]
    style, out = [], []

    # ---- sky, town, floor and headline ----
    lines, tx, ty, ts = o["headline"]
    out += [f'<path fill="{ULTRA}" d="M0 0h{W}v{H}H0z"/>', town(W, hz, o["cell_town"], "#2225a9", "#3a3ecb"),
            floor(W, H, hz, eye, "#17198f", "#2f33bd", 118 if W > 900 else 96), text(lines, tx, ty, ts)]

    # the name's shadow falls towards us
    y0 = o["rows"][-1][2]
    fall = []
    for b in blocks:
        if b["y"] < y0:
            continue
        top, low, x = ground - b["y"] + size / 2 + 1, ground - b["y"] - size / 2 - 1, b["x"] - cell / 2
        fall.append(f'M{n(x + low * .4)} {n(ground + low * .3)}h{cell}L{n(x + cell + top * .4)} {n(ground + top * .3)}h{-cell}z')
    out.append(f'<path class="late" fill="#080954" fill-opacity=".5" d="{"".join(fall)}"/>')

    # ---- the name, one row of blocks at a time ----
    style.append("@keyframes drop{0%{transform:translate(var(--x),-560px) rotate(var(--r));animation-timing-function:cubic-bezier(.45,0,.85,.6)}"
                 "68%{transform:none;animation-timing-function:ease-out}82%{transform:translateY(-9px);animation-timing-function:ease-in}100%{transform:none}}"
                 ".d{animation:drop .66s both}@keyframes late{from{opacity:0}}.late{animation:late .8s 1.9s both}")

    def dropping(cells, letter, row, extra=""):
        wait = turn(letter) * 0.17 + (7 - row) * 0.085 + rnd.random() * 0.06
        return (f'<g class="d" style="--x:{rnd.randint(-26, 26)}px;--r:{rnd.randint(-9, 9)}deg;animation-delay:{n3(wait)}s">'
                f"{solid(cells, eye)}{extra}</g>")

    # the places that a lost block leaves empty
    holes = "".join(f'M{n(b["x"] - size / 2 + 1)} {n(b["y"] - size / 2 + 1)}h{size - 2}v{size - 2}h{2 - size}z' for b in gap)
    out.append(f'<path class="holes" d="{holes}" fill="none" stroke="#c3c6f4" stroke-opacity=".75" stroke-width="1.8"/>')

    # the loose corner that the fixer looks after: it turns round its own foot
    px, py = min(b["x"] for b in lean) - cell / 2, max(b["y"] for b in lean) + cell / 2
    out.append(f'<g class="d" style="--x:0px;--r:4deg;animation-delay:{n3(turn(o["lean"][0]) * .17 + .5)}s"><g transform="translate({n(px)} {n(py)})"><g class="lean">'
               f'<g transform="translate({n(-px)} {n(-py)})">{solid(lean, eye, tag="l")}</g></g></g></g>')

    out.append(f'<g class="wait"><g class="new">{solid(gap, eye, tag="n")}</g></g>')

    # paint the rows that are furthest from the eye first, so sides never cover a neighbour's face
    for letter in range(before):
        rows = {}
        for b in rest:
            if b["letter"] == letter:
                rows.setdefault(b["row"], []).append(b)
        for row in sorted(rows, key=lambda r: -abs(rows[r][0]["y"] - eye[1])):
            out.append(dropping(rows[row], letter, row))

    # ---- six blocks get lost ----
    gx = sum(b["x"] for b in gap) / len(gap)
    for i, b in enumerate(sorted(gap, key=lambda b: -abs(b["x"] - eye[0]) - abs(b["y"] - eye[1]))):
        dx, dy = (b["x"] - gx) * o["spill"][0] + rnd.randint(*o["spill"][1:]), min(H - 24, ground + 30 + rnd.randint(-8, 26)) - b["y"]
        out.append(f'<g class="d" style="--x:0px;--r:0deg;animation-delay:{n3(turn(o["gap"][0]) * .17 + .55 + i * .03)}s"><g transform="translate({n(b["x"])} {n(b["y"])})">'
                   f'<g class="lost" style="--x:{n(dx)}px;--y:{n(dy)}px;--r:{rnd.choice([-1, 1]) * rnd.randint(70, 160)}deg;animation-delay:{n3(START + i * .05)}s">'
                   f'<g transform="translate({n(-b["x"])} {n(-b["y"])})">{solid([b], eye)}</g></g></g></g>')
    rest_at = "transform:translate(var(--x),var(--y)) rotate(var(--r))"
    style.append(frames("lost", LOOP, [
        (0, "transform:none;opacity:1"), (.02, "opacity:1"), (.03, "opacity:0"), (.68, "opacity:0"), (.7, "transform:none;opacity:1;animation-timing-function:ease-out"),
        (.95, "transform:translate(calc(var(--x)*.2),-16px) rotate(calc(var(--r)*.12));animation-timing-function:cubic-bezier(.5,0,.9,.55)"),
        (1.55, rest_at + ";animation-timing-function:ease-out"), (1.7, "transform:translate(calc(var(--x)*1.12),calc(var(--y) - 16px)) rotate(calc(var(--r)*1.1));animation-timing-function:ease-in"),
        (1.86, "transform:translate(calc(var(--x)*1.2),var(--y)) rotate(calc(var(--r)*1.15));opacity:1"),
        (3.0, "transform:translate(calc(var(--x)*1.2),var(--y)) rotate(calc(var(--r)*1.15));opacity:1"),
        (3.3, "transform:translate(calc(var(--x)*1.2),var(--y)) rotate(calc(var(--r)*1.15));opacity:0"), (LOOP, "opacity:0")]))
    style.append(f".lost{{animation:lost {LOOP}s infinite}}@media (prefers-reduced-motion:reduce){{.lost{{opacity:0}}}}")

    # ---- new ones are put in, checked and approved: yellow, then green, then white ----
    style.append(frames("new", LOOP, [(0, "opacity:1"), (.7, "opacity:1"), (.71, "opacity:0"), (5.89, "opacity:0"), (5.9, "opacity:1"), (LOOP, "opacity:1")])
                 + f".wait{{animation:late .01s {START}s both}}")
    for part_name, colours in {"f": ("#ffcc00", "#23d18b", "#fff"), "s": ("#b28c00", "#13865a", "#a7aef0"), "u": ("#8c6e00", "#0d6844", "#7c83d8")}.items():
        yellow, green, white = colours
        style.append(frames(f"n{part_name}", LOOP, [(0, f"fill:{white}"), (.8, f"fill:{white}"), (.9, f"fill:{yellow}"), (7.1, f"fill:{yellow}"), (7.3, f"fill:{green}"), (8.5, f"fill:{green}"), (9.1, f"fill:{white}"), (LOOP, f"fill:{white}")]))
        orange = {"f": "#ff7a1a", "s": "#b14f0a", "u": "#8a3d07"}[part_name]
        style.append(frames(f"l{part_name}", LOOP, [(0, f"fill:{white}"), (9.5, f"fill:{white}"), (9.8, f"fill:{orange}"), (11.35, f"fill:{orange}"), (11.9, f"fill:{white}"), (LOOP, f"fill:{white}")]))
        style.append(f".n{part_name}{{animation:n{part_name} {LOOP}s {START}s infinite}}.l{part_name}{{animation:l{part_name} {LOOP}s {START}s infinite}}")
    style.append(frames("holes", LOOP, [(0, "opacity:0"), (.8, "opacity:0"), (1.1, "opacity:1"), (5.8, "opacity:1"), (5.9, "opacity:0"), (LOOP, "opacity:0")]))
    style.append(frames("lean", LOOP, [
        (0, "transform:none"), (9.3, "transform:none;animation-timing-function:ease-in"), (9.75, "transform:rotate(-17deg);animation-timing-function:ease-out"),
        (9.9, "transform:rotate(-14deg)"), (10.55, "transform:rotate(-15deg);animation-timing-function:ease-out"), (10.68, "transform:rotate(-6deg)"),
        (11.15, "transform:rotate(-8deg);animation-timing-function:ease-out"), (11.28, "transform:rotate(3deg)"), (11.45, "transform:rotate(-1deg)"), (11.6, "transform:none"), (LOOP, "transform:none")]))
    style.append("".join(f".{c}{{animation:{c} {LOOP}s {START}s infinite both}}" for c in ("holes", "lean")) + ".new{animation:new " + f"{LOOP}s {START}s infinite}}")

    # ---- the tester checks the gap, then the repair ----
    left, right = min(b["x"] for b in gap) - cell / 2 - 9, max(b["x"] for b in gap) + cell / 2 + 9
    up, down = min(b["y"] for b in gap) - cell / 2 - 9, max(b["y"] for b in gap) + cell / 2 + 9
    out.append(f'<g class="check">{brackets(left, up, right - left, down - up, arm=13)}</g>')
    style.append(frames("check", LOOP, [(0, "opacity:0"), (1.6, "opacity:0"), (1.65, "opacity:1"), (1.95, "opacity:1"), (2.0, "opacity:.15"), (2.2, "opacity:.15"), (2.25, "opacity:1"),
                                        (3.2, "opacity:1"), (3.4, "opacity:0"), (6.2, "opacity:0"), (6.25, "opacity:1"), (6.5, "opacity:1"), (6.55, "opacity:.15"), (6.7, "opacity:.15"),
                                        (6.75, "opacity:1"), (7.1, "opacity:1"), (7.25, "opacity:0"), (LOOP, "opacity:0")]) + f".check{{opacity:0;animation:check {LOOP}s {START}s infinite}}")
    tx, ty = o["tester"]
    lift = "transform:rotate(-34deg)"
    out.append(f'<g class="walk">{shadow(tx, ty - 1, 42)}{robot("Tester", tx, ty, 1.55, look=(.85, -.85), arm="lens")}</g>')
    style.append(frames("lens", LOOP, [(0, "transform:none"), (1.5, "transform:none"), (1.8, lift), (2.4, "transform:rotate(-24deg)"), (3.0, lift), (3.4, "transform:none"), (6.0, "transform:none"),
                                       (6.25, lift), (7.0, lift), (7.3, "transform:none"), (LOOP, "transform:none")])
                 + f".lens{{animation:lens {LOOP}s {START}s infinite}}"
                 "@keyframes walk{0%{transform:translateX(330px)}20%{transform:translate(260px,-9px)}40%{transform:translateX(190px)}60%{transform:translate(120px,-9px)}80%{transform:translateX(50px)}90%{transform:translate(20px,-7px)}100%{transform:none}}"
                 ".walk{animation:walk 1.3s 1.9s both}")

    # ---- the reviewer approves, the fixer straightens the loose corner ----
    rx, ry = o["reviewer"]
    out.append(f'<g class="d" style="--x:0px;--r:-14deg;animation-delay:2.1s">{robot("Reviewer", rx, ry, look=(.75, -.2), body="hop")}</g>')
    out.append(f'<g transform="translate({o["tick"][0]} {o["tick"][1]})"><g class="tick">{tick(0, 0, 17)}</g></g>')
    style.append(frames("hop", LOOP, [(0, "transform:none"), (6.95, "transform:none;animation-timing-function:ease-out"), (7.15, "transform:translateY(-13px) rotate(-5deg);animation-timing-function:ease-in"),
                                      (7.35, "transform:none;animation-timing-function:ease-out"), (7.5, "transform:translateY(-5px);animation-timing-function:ease-in"), (7.65, "transform:none"), (LOOP, "transform:none")])
                 + f".hop{{animation:hop {LOOP}s {START}s infinite}}"
                 + frames("tick", LOOP, [(0, "transform:scale(0)"), (7.1, "transform:scale(0);animation-timing-function:ease-out"), (7.3, "transform:scale(1.35)"), (7.45, "transform:scale(.95)"), (7.55, "transform:scale(1)"),
                                         (9.0, "transform:scale(1);opacity:1"), (9.3, "transform:scale(1);opacity:0"), (LOOP, "transform:scale(0);opacity:0")])
                 + f".tick{{animation:tick {LOOP}s {START}s infinite both}}")
    fx, fy = o["fixer"]
    out.append(f'<g class="d" style="--x:0px;--r:12deg;animation-delay:2.35s">{robot("Fixer", fx, fy, look=(.95, .4), arm="hit")}</g>')
    style.append(frames("hit", LOOP, [(0, "transform:none"), (9.95, "transform:none;animation-timing-function:ease-out"), (10.35, "transform:rotate(-46deg);animation-timing-function:ease-in"), (10.55, "transform:rotate(14deg)"),
                                      (10.65, "transform:rotate(8deg);animation-timing-function:ease-out"), (10.95, "transform:rotate(-46deg);animation-timing-function:ease-in"), (11.15, "transform:rotate(18deg)"), (11.5, "transform:rotate(10deg)"), (11.9, "transform:none"), (LOOP, "transform:none")])
                 + f".hit{{animation:hit {LOOP}s {START}s infinite}}")

    # ---- the developer flies off and comes back with new blocks ----
    hx, hy = o["developer"]
    ax, ay = o["away"]
    top = min(b["y"] for b in gap) - cell / 2
    to = (gx - hx, top - hy)
    load = f'<g class="load" transform="translate({n(-gx)} {n(-top)})">{solid(gap, eye, "lemon")}</g>'
    speed = '<path class="speed" d="M34-78h46M44-52h62M36-26h40" fill="none" stroke="#5b60ea" stroke-width="4.5" stroke-linecap="round"/>'
    out.append(f'<g transform="translate({hx} {hy})"><g class="come"><g class="fly">{speed}{load}<g class="bob">{robot("Developer", 0, 0, look=(-.75, .8))}</g></g></g></g>')
    move = lambda x, y, r, ease="ease-in-out": f"transform:translate({n(x)}px,{n(y)}px) rotate({r}deg);animation-timing-function:{ease}"
    style.append(frames("fly", LOOP, [(0, move(0, 0, 0)), (2.0, move(0, 0, 0, "cubic-bezier(.5,0,.8,.5)")), (2.9, move(ax, ay, 14)), (3.5, move(ax, ay, -10, "cubic-bezier(.2,.6,.4,1)")),
                                      (4.8, move(to[0], to[1] - 56, -3)), (5.2, move(to[0], to[1] - 60, 0, "ease-in")), (5.8, move(*to, 0)), (6.05, move(*to, 0)), (6.9, move(0, 0, 0)), (LOOP, move(0, 0, 0))])
                 + f".fly{{animation:fly {LOOP}s {START}s infinite}}"
                 + frames("load", LOOP, [(0, "opacity:0"), (3.0, "opacity:0"), (3.1, "opacity:1"), (5.9, "opacity:1"), (5.91, "opacity:0"), (LOOP, "opacity:0")]) + f".load{{opacity:0;animation:load {LOOP}s {START}s infinite}}"
                 + frames("speed", LOOP, [(0, "opacity:0"), (3.45, "opacity:0"), (3.55, "opacity:1"), (4.0, "opacity:1"), (4.5, "opacity:0"), (LOOP, "opacity:0")]) + f".speed{{opacity:0;animation:speed {LOOP}s {START}s infinite}}"
                 + "@keyframes bob{to{transform:translateY(-7px)}}.bob{animation:bob 1.1s ease-in-out infinite alternate}"
                 + f"@keyframes come{{from{{transform:translate({ax}px,{ay}px)}}}}.come{{animation:come 1.1s 2.2s cubic-bezier(.2,.7,.3,1) both}}")

    return picture(W, H, "".join(out), "".join(style), "Four small robots build the name Abhigyan out of blocks and repair it. I build software that decides.", 18 if W > 900 else 26)


def n3(value):
    return f"{value:.2f}".rstrip("0").rstrip(".")
