"""Four strips, one per project. Each shows in a few seconds what the project decides."""
from crew import INK, Reel, badge, brackets, floor, loose, n, picture, robot, shadow, solid
from lettering import outline, text

WORLDS = {  # sky, floor, floor lines, text
    "night": ("#11123f", "#0c0d33", "#2b2f86", "#ffffff"),
    "sky": ("#62cbff", "#4dbbf2", "#8adaff", INK),
    "mint": ("#23d18b", "#1fc07f", "#62e6b2", INK),
    "tangerine": ("#ff7a1a", "#f06a0c", "#ffa562", INK),
}
FEET = 250  # where robots stand in a scene that is 600 wide and 300 high


def label(words, x, y, size=19, colour="#fff", align="middle", weight=700):
    return text(words, x, y, size, colour, weight=weight, width=108, align=align, track=0)


def orchestrator(ink, small):
    """A piece of code is written, fails a test, is repaired, passes, is approved and then merged."""
    reel, out, who = Reel(11), [], {"Developer": 58, "Fixer": 180, "Tester": 302, "Reviewer": 424}
    cell, wx, high = 42, 514, 112
    wall = [{"x": wx + c * cell, "y": FEET - 21 - r * cell, "size": 40} for c in (0, 1) for r in range(4) if (c, r) != (0, 3)]
    gap = (wx, FEET - 21 - 3 * cell)
    out.append(shadow(wx + 21, FEET + 2, 62) + solid(wall, (300, 170), "mint"))
    out.append(f'<path d="M{gap[0] - 19} {gap[1] - 19}h38v38h-38z" fill="none" stroke="#c3c6f4" stroke-opacity=".7" stroke-width="2"/>')
    nod = lambda at: [(at, "transform:none;animation-timing-function:ease-out"), (at + .15, "transform:translateY(-9px)"), (at + .32, "transform:none")]
    hit = lambda *times: [s for at in times for s in ((at, "transform:none;animation-timing-function:ease-out"), (at + .22, "transform:rotate(-44deg);animation-timing-function:ease-in"), (at + .38, "transform:rotate(14deg)"), (at + .5, "transform:none"))]
    moves = {"Developer": hit(.35, .85), "Fixer": hit(4.0, 4.5), "Tester": [(2.1, "transform:none"), (2.3, "transform:rotate(-30deg)"), (2.9, "transform:rotate(-30deg)"), (3.1, "transform:none"), (6.0, "transform:none"), (6.2, "transform:rotate(-30deg)"), (6.7, "transform:rotate(-30deg)"), (6.9, "transform:none")],
             "Reviewer": nod(7.8)}
    for role, x in who.items():
        name = f"m{role[0]}"
        reel.css.append(_named(name, reel, moves[role]))
        out.append(shadow(x, FEET, 32) + robot(role, x, FEET, 1.3, look=(0, -.95), **({"body": name} if role == "Reviewer" else {"arm": name})))
        out.append(label(role, x, FEET + 33, small, ink))
    out.append(label("Merged", wx + 21, FEET + 33, small, ink))
    D, F, T, R = who.values()
    code = f'<path d="M-11-9h13M-11 0h22M-11 9h9" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
    block = loose(0, 0, 40, "mint", 7, "b") + code
    reel.paint("b", [(0, "lemon"), (2.75, "orange"), (4.85, "lemon"), (7.9, "mint")])
    path = [(0, D, high), (1.35, D, high), (2.05, T, high), (3.15, T, high), (3.75, F, high), (5.3, F, high), (5.9, T, high), (7.05, T, high), (7.65, R, high), (8.6, R, high), (9.2, *gap), (11, *gap)]
    grow = reel.act(block, [(0, "transform:scale(0);opacity:1"), (.55, "transform:scale(0);animation-timing-function:ease-out"), (.75, "transform:scale(1.2)"), (.9, "transform:none"),
                            (2.75, "transform:none"), (2.8, "transform:rotate(-9deg)"), (2.87, "transform:rotate(9deg)"), (2.94, "transform:rotate(-6deg)"), (3.0, "transform:none"), (10.6, "transform:none;opacity:1"), (10.9, "transform:none;opacity:0")])
    out.append(reel.hop(grow, path, gap))
    look = brackets(T - 32, high - 32, 66, 66, "#a9e4ff", 14, 4)
    out.append(reel.show(look, [(2.15, 2.35), (2.5, 2.95), (6.0, 6.2), (6.35, 6.85)], fade=.05))
    out.append(reel.pop(badge(0, 0, False, 14), T + 34, high - 34, [(2.75, 3.1)], 0) + reel.pop(badge(0, 0, True, 14), T + 34, high - 34, [(6.6, 7.0)], 0) + reel.pop(badge(0, 0, True, 17), R + 36, high - 34, [(7.95, 8.5)], 0))
    return "".join(out), reel


def _named(name, reel, steps):
    """Keyframes for a part inside a robot, which gets its class name from outside."""
    reel.act("", steps)
    old = reel.css.pop().split("{")[0].split()[-1]
    reel.act("", steps)
    return reel.css.pop().replace(old, name)


def hunch(ink, small):
    """Alerts arrive one by one. Urgent ones reach the phone, the others wait in the digest."""
    reel, out = Reel(12), []
    px, tx, sx, sy = 80, 520, 300, 92
    out.append(shadow(px, FEET + 2, 56) + f'<path d="M{px + 57} 78l9 9v164h-106l-9-9z" fill="#2b2f78"/><rect x="{px - 59}" y="68" width="118" height="174" rx="14" fill="{INK}"/><rect x="{px - 50}" y="80" width="100" height="150" rx="6" fill="#d9f1ff"/>')
    out.append(shadow(tx, FEET + 2, 74))
    out.append(f'<path d="M{tx - 65} {FEET - 52}h130v26h-130z" fill="#8c6e00"/>')
    front = [{"x": tx + c * 26, "y": FEET - 13 - r * 26, "size": 25} for c in range(-2, 3) for r in (0, 1)]
    raise_arm = []
    alerts = [("A bank code", True), ("A sale alert", False), ("A phone call", True)]
    flying = []
    for i, (words, urgent) in enumerate(alerts):
        t = i * 4
        wide = outline(words, 0, 0, 20, weight=750, width=108, track=0)[1] + 34
        card = (f'<path d="M{n(wide / 2)}-22l6 6v44H{n(-wide / 2 + 6)}l-6-6z" fill="#2c82b4"/><path d="M{n(-wide / 2)}-22h{n(wide)}v44h{n(-wide)}z" fill="#fff"/>' + label(words, 0, 7, 20, INK, weight=750))
        goal, size = ((px, 122 if i == 0 else 168), .56) if urgent else ((tx, FEET - 40), .6)
        leave = 11.6 if urgent else t + 3.6
        place = lambda x, y, s=1, r=0: f"transform:translate({n(x)}px,{n(y)}px) rotate({r}deg) scale({s})"
        steps = [(0, place(760, 60) + ";opacity:1"), (t + .01, place(760, 60) + ";animation-timing-function:cubic-bezier(.2,.7,.3,1)"), (t + .9, place(sx, sy)), (t + 2.2, place(sx, sy) + ";animation-timing-function:cubic-bezier(.5,0,.4,1)")]
        if urgent:
            steps += [(t + 2.9, place(*goal, size)), (leave, place(*goal, size) + ";opacity:1"), (11.9, place(*goal, size) + ";opacity:0")]
        else:
            steps += [(t + 2.75, place(tx, 110, .8) + ";animation-timing-function:ease-in"), (t + 3.15, place(tx, FEET - 26, size)), (leave, place(tx, FEET - 26, size) + ";opacity:1"), (leave + .1, place(tx, FEET - 26, size) + ";opacity:0")]
        rest = place(*goal, size) if urgent else place(sx, sy)
        flying.append(reel.act(card, steps, rest))
        raise_arm += [(t + .9, "transform:none"), (t + 1.1, "transform:rotate(-32deg)"), (t + 2.0, "transform:rotate(-32deg)"), (t + 2.2, "transform:none")]
    checks = [(t + a, t + b) for t in (0, 4, 8) for a, b in ((1.0, 1.2), (1.35, 2.1))]
    out += flying + [solid(front, (300, 170), "lemon")]
    reel.css.append(_named("mT", reel, raise_arm))
    out.append(shadow(sx, FEET, 34) + robot("Tester", sx, FEET, 1.4, look=(.1, -.95), arm="mT"))
    out.append(reel.show(brackets(sx - 96, sy - 36, 196, 74, "#fff", 15, 4.5), checks, 1, .05))
    out.append(reel.pop(badge(0, 0, True, 17), px + 57, 72, [(2.95, 3.9), (10.95, 11.6)]))
    out.append(label("Show now", px, FEET + 33, small, ink) + label("Save for later", tx, FEET + 33, small, ink))
    return "".join(out), reel


def train(bad=False):
    """A metro train made of four blocks, with its front at the right."""
    cars = "".join(loose(x, 0, 37, "white", 6) for x in (-57, -19, 19))
    front = '<path d="M57 6l0 0M69-13l13 21v16h-38l-6-6" fill="#a7aef0"/><path d="M38.500-18.500h22l15 22v15h-37z" fill="#fff"/>'
    windows = "".join(f'<path d="M{x - 11}-11h22v13h-22z" fill="#1b1e9c"/>' for x in (-57, -19, 19)) + '<path d="M44-11h14l9 13h-23z" fill="#1b1e9c"/>'
    stripe = f'<path d="M-75.500 8H75.500v6h-151z" fill="{"#ff7a1a" if bad else "#ffcc00"}"/>'
    wheels = "".join(f'<circle cx="{x}" cy="21" r="6.500" fill="{INK}"/>' for x in (-66, -44, -10, 10, 44, 62))
    return wheels + front + cars + windows + stripe


def metgo(ink, small):
    """Trains are checked on their way out. One with an expired certificate is sent to maintenance."""
    reel, out = Reel(11), []
    high, low = 138, 236
    rail = lambda d: f'<path d="{d}" fill="none" stroke="#0e7a50" stroke-width="11" stroke-dasharray="5 9"/><path d="{d}" fill="none" stroke="{INK}" stroke-width="4"/>'
    out.append(rail(f"M352 {high}C410 {high} 400 {low} 462 {low}H640") + rail(f"M0 {high}H640"))
    stop, body = 262, high - 27
    ride = lambda x, y=body, r=0, ease="linear": f"transform:translate({n(x)}px,{n(y)}px) rotate({r}deg);animation-timing-function:{ease}"
    out.append('<clipPath id="out"><path d="M30-20H640V320H30z"/></clipPath>')
    first = reel.act(train(), [(0, ride(-70, ease="cubic-bezier(.2,.6,.3,1)")), (1.1, ride(stop)), (2.3, ride(stop, ease="cubic-bezier(.6,0,.9,.6)")), (3.5, ride(760))], "transform:translate(540px,%dpx)" % body)
    flag = f'<g transform="translate(-20 -46)"><path d="M0 28v-22" stroke="{INK}" stroke-width="3"/><path d="M-19-15h38v24h-38z" fill="#fff" stroke="{INK}" stroke-width="2.500"/><path d="M-6-9l12 12M6-9l-12 12" stroke="#ff7a1a" stroke-width="4.500" stroke-linecap="round"/></g>'
    second = reel.act(flag + train(True), [(0, ride(-70)), (3.5, ride(-70, ease="cubic-bezier(.2,.6,.3,1)")), (4.6, ride(stop)), (6.0, ride(stop, ease="ease-in")), (6.45, ride(330)), (6.9, ride(404, body + 52, 38)), (7.3, ride(474, low - 27, 6, "ease-out")), (7.7, ride(520, low - 27)), (10.4, ride(520, low - 27, ease="ease-in")), (11, ride(760, low - 27))], "transform:translate(520px,%dpx)" % (low - 27))
    third = reel.act(train(), [(0, ride(-70)), (7.4, ride(-70, ease="cubic-bezier(.2,.6,.3,1)")), (8.5, ride(stop)), (9.5, ride(stop, ease="cubic-bezier(.6,0,.9,.6)")), (10.7, ride(760))], "transform:translate(262px,%dpx)" % body)
    out.append(f'<g clip-path="url(#out)">{first}{second}{third}</g>')
    shed = [{"x": 12 + c * 24, "y": high - 10 - r * 24, "size": 23} for c in (0, 1) for r in range(4)]
    out.append(solid(shed, (300, 170), "ink") + "".join(f'<path d="M{x} {high - 80}h9v9h-9z" fill="#ffcc00"/>' for x in (8, 32)))
    reel.css.append(_named("mR", reel, [s for t in (1.6, 5.2, 8.9) for s in ((t, "transform:none;animation-timing-function:ease-out"), (t + .15, "transform:translateY(-8px)"), (t + .32, "transform:none"))]))
    out.append(shadow(stop - 40, FEET + 6, 32) + robot("Reviewer", stop - 40, FEET + 6, 1.24, look=(.25, -.95), body="mR"))
    out.append(reel.show(brackets(stop - 96, body - 34, 194, 66, "#fff", 15, 4.5), [(1.15, 1.35), (1.5, 2.2), (4.65, 4.85), (5.0, 5.9), (8.55, 8.75), (8.9, 9.4)], 1, .05))
    out.append(reel.pop(badge(0, 0, True), stop + 104, body - 44, [(1.6, 2.2), (8.9, 9.4)]) + reel.pop(badge(0, 0, False), stop + 104, body - 44, [(5.1, 5.9)], 0))
    out.append(label("Service", 590, high - 60, small, ink, "right") + label("Maintenance", 590, low + 42, small, ink, "right"))
    return "".join(out), reel


def casenexus(ink, small):
    """Two complaints use different words for the same problem. The words are matched, then the cases are linked."""
    reel, out = Reel(10), []

    def paper(x, y, bar, office, lines, turn, start, side):
        w, h, size = 226, 138, 20.5
        parts = [f'<path d="M{w} 0l8 8v{h}H8l-8-8z" fill="#a7aef0"/><path d="M0 0h{w}v{h}H0z" fill="#fff"/><path d="M0 0h{w}v36H0z" fill="{bar}"/>', label(office, 16, 25, 18, INK, "left")]
        for i, (words, at) in enumerate(lines):
            wide = outline(words, 0, 0, size, weight=780, width=104, track=0)[1]
            mark = f'<path d="M0 0h{n(wide + 10)}v29H0z" fill="#ffcc00"/>'
            grown = reel.act(mark, [(0, "transform:scaleX(0)"), (at, "transform:scaleX(0);animation-timing-function:ease-out"), (at + .3, "transform:none"), (9.4, "transform:none;opacity:1"), (9.7, "transform:none;opacity:0")])
            parts.append(f'<g transform="translate(12 {50 + i * 38})">{grown}</g>' + text(words, 17, 72 + i * 38, size, INK, weight=780, width=104, track=0))
        far = f"transform:translate({side * 60}px,-220px) rotate({side * 16}deg)"
        inside = reel.act("".join(parts), [(0, far + ";opacity:1;animation-timing-function:cubic-bezier(.2,.7,.3,1.1)")] * (start == 0) + [(0, far), (start, far + ";animation-timing-function:cubic-bezier(.2,.7,.3,1.1)")] * (start > 0) + [(start + .7, "transform:none"), (9.4, "transform:none;opacity:1"), (9.8, "transform:none;opacity:0")])
        return f'<g transform="translate({x} {y}) rotate({turn})">{inside}</g>'

    out.append(paper(12, 44, "#62cbff", "Office A", [("Lab fees", 2.6), ("charged twice", 1.7)], -2.5, 0, -1))
    out.append(paper(362, 38, "#ffcc00", "Office B", [("Duplicate", 2.0), ("practical payment", 2.9)], 2.5, .5, 1))
    for i in range(5):
        out.append(reel.pop(loose(0, 0, 22, "white", 5), 300 + (i - 2) * 24, 116, [(3.7 + abs(i - 2) * -.14 + .28, 9.3)]))
    out.append(reel.pop(badge(0, 0, True, 21), 300, 72, [(4.6, 9.2)]))
    reel.css.append(_named("mF", reel, [s for at in (3.5, 3.95) for s in ((at, "transform:none;animation-timing-function:ease-out"), (at + .2, "transform:rotate(-44deg);animation-timing-function:ease-in"), (at + .36, "transform:rotate(12deg)"), (at + .45, "transform:none"))]))
    out.append(shadow(300, FEET + 8, 34) + robot("Fixer", 300, FEET + 6, 1.3, look=(0, -.95), arm="mF"))
    out.append(label("Different words, same problem", 300, FEET + 36, small, ink))
    return "".join(out), reel


STRIPS = {
    "orchestrator": ("night", "Orchestrator", ["When can code from a free", "AI model be merged?"], orchestrator,
                     "Four robots pass a block of code along. It fails a test, is repaired, passes, is approved and is merged."),
    "hunch": ("sky", "Hunch", ["Can this interruption wait?"], hunch, "A robot checks alerts. A bank code and a phone call are shown at once, a sale alert is saved for later."),
    "metgo": ("mint", "MetGo", ["Which of 25 metro trains", "can run tomorrow?"], metgo, "A robot checks trains. Healthy ones go into service, one with an expired certificate goes to maintenance."),
    "casenexus": ("tangerine", "CaseNexus", ["Are two offices investigating", "the same issue?"], casenexus, "Two complaints with different words are recognised as the same problem and linked."),
}


def strip(key, phone=False):
    world, name, question, scene, story = STRIPS[key]
    sky, ground, line, ink = WORLDS[world]
    inside, reel = scene(ink, 21 if phone else 18)
    accent = "#ffcc00" if world == "night" else ink
    if phone:
        W, H, ox, oy = 640, 460, 20, 158
        words = text(name, 30, 76, 56, ink) + text(question, 32, 118, 29, accent, weight=700, width=108, track=0, lead=1.25)
    else:
        W, H, ox, oy = 1200, 300, 584, 0
        top = 158 if len(question) == 1 else 138
        words = text(name, 56, top, 62, ink) + text(question, 59, top + 46, 28, accent, weight=700, width=108, track=0, lead=1.28)
    hz, eye = oy + 172, (ox + 300, oy + 172)
    ground_lines = floor(W, H, hz, (eye[0], eye[1] - 40), ground, line, 100)
    body = f'<path fill="{sky}" d="M0 0h{W}v{H}H0z"/>{ground_lines}{words}<g transform="translate({ox} {oy})">{inside}</g>'
    return picture(W, H, body, "".join(reel.css), story, 26 if phone else 18)


def link(words, main=False):
    """A button that looks pressed out of the page."""
    path, wide = outline(words, 24, 36, 21, weight=780, width=108, track=0)
    W = round(wide + 48)
    face, side, ink = ("#ffcc00", "#a98600", INK) if main else ("#1b1e9c", "#0d0f5c", "#fff")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 62" width="{W}" height="62"><rect y="6" width="{W}" height="56" rx="9" fill="{side}"/>'
            f'<rect width="{W}" height="56" rx="9" fill="{face}"/><path fill="{ink}" d="{path}"/></svg>\n')


if __name__ == "__main__":
    import os

    from hero import TALL, WIDE, hero

    art = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "art")
    files = {"hero.svg": hero(WIDE), "hero-phone.svg": hero(TALL)}
    for key in STRIPS:
        files[f"{key}.svg"], files[f"{key}-phone.svg"] = strip(key), strip(key, True)
    files |= {"portfolio.svg": link("See my portfolio", True), "resume.svg": link("Résumé"), "linkedin.svg": link("LinkedIn"), "email.svg": link("Email me")}
    for name, svg in files.items():
        with open(os.path.join(art, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(svg)
        print(name, len(svg))
