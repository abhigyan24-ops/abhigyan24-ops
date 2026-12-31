"""Connect Four on my GitHub profile: visitors against the Tester, a robot that explains its moves.

A visitor opens an issue called "drop 4". A GitHub Action runs this file, which plays the visitor's block,
looks a few moves ahead, answers, redraws the board and replies on the issue. Only the standard library is used.
"""
import json
import os
import re
import subprocess
from pathlib import Path

from crew import INK, TONES, ULTRA, badge, floor, n, picture, robot, shadow, spell, solid

ROOT = Path(__file__).resolve().parent.parent
GAME, README = ROOT / "game", ROOT / "README.md"
COLS, ROWS, AHEAD, WIN = 7, 6, 4, 100_000
PAGE = "https://github.com/abhigyan24-ops"
NEW = {"moves": "", "visitors": 0, "tester": 0, "draws": 0, "turns": 0, "players": [], "answered": [], "last": None}


# ---- the rules. A side is one number with a bit for every place it holds, seven bits to a column ----
def bit(col, row):
    return 1 << (col * 7 + row)


LINES = [sum(bit(c + i * dc, r + i * dr) for i in range(4))
         for c in range(COLS) for r in range(ROWS) for dc, dr in ((1, 0), (0, 1), (1, 1), (1, -1))
         if c + 3 * dc < COLS and 0 <= r + 3 * dr < ROWS]


def height(both, col):
    return ((both >> (col * 7)) & 0x3F).bit_count()


def free(both):
    """Columns with room, the middle ones first."""
    return [c for c in (3, 2, 4, 1, 5, 0, 6) if height(both, c) < ROWS]


def four(side):
    return next((line for line in LINES if side & line == line), 0)


def replay(moves):
    """Both sides after a list of moves. Visitors always start."""
    sides = [0, 0]
    for i, m in enumerate(moves):
        col = int(m) - 1
        sides[i % 2] |= bit(col, height(sides[0] | sides[1], col))
    return sides


def over(moves):
    """'visitors', 'tester', 'draw', or None while the game goes on."""
    visitors, tester = replay(moves)
    return "visitors" if four(visitors) else "tester" if four(tester) else "draw" if len(moves) == COLS * ROWS else None


# ---- how the robot decides ----
def lines_open(me, you):
    """Lines of four that one side can still complete, worth more the fuller they are."""
    worth = (0, 1, 5, 18, 0)
    total = 0
    for line in LINES:
        mine, yours = (me & line).bit_count(), (you & line).bit_count()
        if mine and not yours:
            total += worth[mine]
        elif yours and not mine:
            total -= worth[yours]
    return total


def best(me, you, depth, low, high):
    """How good the position is for the side about to move, looking `depth` moves ahead."""
    options = free(me | you)
    if not options:
        return 0
    if depth == 0:
        return lines_open(me, you)
    for col in options:
        moved = me | bit(col, height(me | you, col))
        score = WIN + depth if four(moved) else -best(you, moved, depth - 1, -high, -low)
        low = max(low, score)
        if low >= high:
            break
    return low


def think(moves):
    """A score for every column that has room."""
    visitors, tester = replay(moves)
    scores = {}
    for col in free(visitors | tester):
        moved = tester | bit(col, height(visitors | tester, col))
        scores[col + 1] = WIN + AHEAD if four(moved) else -best(visitors, moved, AHEAD - 1, -10 * WIN, 10 * WIN)
    return scores


def winning(side, other):
    """Columns where this side would complete four right now."""
    return [c + 1 for c in sorted(free(side | other)) if four(side | bit(c, height(side | other, c)))]


def names(columns):
    words = [str(c) for c in columns]
    return ("column " if len(words) == 1 else "columns ") + (" and ".join([", ".join(words[:-1]), words[-1]]) if len(words) > 1 else words[0])


def decide(moves):
    """The robot's column, its scores, and its reason in words. The reason only says what it worked out."""
    scores = think(moves)
    visitors, tester = replay(moves)
    danger, traps = winning(visitors, tester), sorted(c for c, s in scores.items() if s < -WIN / 2)
    choice = max(scores, key=lambda c: (scores[c], c in danger))  # the first of equals, and columns start from the middle
    after = replay(moves + str(choice))[1]
    if four(after):
        why = "That completes four in a row."
    elif choice in danger:
        why = "You were one block away from four in a row there, so I had to block it."
        if len(danger) > 1:
            why = f"You can finish in {names(danger)}. I can only block one of them."
    elif scores[choice] < -WIN / 2:
        why = "Every column loses if you find the right answer. This one holds out the longest."
    elif scores[choice] > WIN / 2:
        why = "From here I can force four in a row, whatever you do."
    elif winning(after, visitors):
        why = f"Now I need one more block, so watch {names(winning(after, visitors))}."
    elif traps:
        why = f"{names(traps).capitalize()} would have let you win, so I stayed away."
    else:
        why = "I looked four moves ahead, and this kept the most lines open for me."
    return choice, scores, why


def turn(state, col, player):
    """Plays one visitor's block and the robot's answer. Returns what to tell the visitor."""
    if over(state["moves"]):
        state["moves"] = ""  # the last game is finished, so this block starts a new one
    both = sum(replay(state["moves"]))
    if height(both, col - 1) == ROWS:
        return f"Column {col} is full, so nothing changed. Pick another one on [the board]({PAGE})."
    state["moves"] += str(col)
    state["turns"] += 1
    if player not in state["players"]:
        state["players"].append(player)
    last = {"player": player, "column": col, "reply": None, "scores": {}, "why": ""}
    said = f"You dropped a block in column {col}."
    if not over(state["moves"]):
        last["reply"], scores, last["why"] = decide(state["moves"])
        last["scores"] = {str(c): s for c, s in sorted(scores.items())}
        state["moves"] += str(last["reply"])
        said += f" I answered in column {last['reply']}. {last['why']}"
    result = over(state["moves"])
    if result:
        state[{"draw": "draws"}.get(result, result)] += 1
        said += {"visitors": " **That's four in a row. You win!**", "tester": " **I win this one.**", "draw": " **The board is full: a draw.**"}[result]
        said += " The next block starts a new game."
    state["last"] = last
    return f"{said}\n\n[See the board]({PAGE})"


# ---- the picture ----
W, H, TOP, LEFT, WIDE, TALL = 1000, 500, 10, 150, 100, 62


def middle(col, row):
    return LEFT + (col + .5) * WIDE, TOP + (ROWS - 1 - row + .5) * TALL


def brick(x, y, tone, ring, extra=""):
    """A block for the board. Visitors' blocks carry a square and the robot's a ring, so colour is not the only clue."""
    face, side, _ = TONES[tone]
    w, h, d = 90, 52, 7
    mark = '<circle r="11"' if ring else '<path d="M-10-10h20v20h-20z"'
    return (f'<g transform="translate({n(x - 3)} {n(y - 3)})"><g{extra}><path fill="{side}" d="M{w / 2:g} {-h / 2:g}l{d} {d}v{h}h{-w}l{-d} {-d}z"/>'
            f'<path fill="{face}" d="M{-w / 2:g} {-h / 2:g}h{w}v{h}h{-w}z"/>{mark} fill="none" stroke="{side}" stroke-width="5"/></g></g>')


def draw(state):
    """The board as it stands. The last two blocks fall in again whenever somebody opens the page."""
    moves, last, result = state["moves"], state["last"], over(state["moves"])
    eye, hz = (W / 2, 330), 330
    out = [f'<path fill="{ULTRA}" d="M0 0h{W}v{H}H0z"/>', floor(W, H, hz, (eye[0], hz - 30), "#17198f", "#2f33bd", 90)]
    foot = TOP + ROWS * TALL
    out.append(f'<path fill="#11137a" d="M{LEFT - 8} {TOP - 10}h{COLS * WIDE + 16}V{foot + 6}h{-COLS * WIDE - 16}z"/>'
               + "".join(f'<path d="M{LEFT + c * WIDE + 6} {n(TOP + r * TALL + 5)}h88v52h-88z"/>' for c in range(COLS) for r in range(ROWS)).join(('<g fill="none" stroke="#5358d8" stroke-width="2">', "</g>"))
               + f'<path fill="#a7aef0" d="M{LEFT - 14} {foot + 4}h{COLS * WIDE + 28}v12h{-COLS * WIDE - 28}z"/>')
    line = four(replay(moves)[0]) or four(replay(moves)[1])
    level, style = [0] * COLS, []
    fresh = len(moves) - (2 if last and last["reply"] else 1)
    for i, m in enumerate(moves):
        col = int(m) - 1
        row, robots = level[col], i % 2 == 1
        level[col] += 1
        x, y = middle(col, row)
        extra = f' class="fall" style="--y:{n(-y - 60)}px;animation-delay:{(.5, 2.3)[i - fresh]}s"' if i >= fresh else ""
        out.append(brick(x, y, "sky" if robots else "lemon", robots, extra))
        if line & bit(col, row):
            out.append(f'<path class="won" d="M{n(x - 48)} {n(y - 29)}h90v52h-90z" fill="none" stroke="#fff" stroke-width="6"/>')
    style.append("@keyframes fall{0%{transform:translateY(var(--y));animation-timing-function:cubic-bezier(.5,0,.9,.6)}70%{transform:none;animation-timing-function:ease-out}84%{transform:translateY(-12px);animation-timing-function:ease-in}100%{transform:none}}"
                 ".fall{animation:fall .75s both}@keyframes won{50%{stroke-opacity:.15}}@keyframes seen{from{opacity:0}}.won{animation:seen .2s 3.1s both,won 1.1s 3.3s 6}")
    # what the robot thought of each column
    base = H - 12
    if last and last["scores"]:
        scores = {int(c): s for c, s in last["scores"].items()}
        normal = [s for s in scores.values() if abs(s) < WIN / 2] or [0]
        low, span = min(normal), max(max(normal) - min(normal), 1)
        for c, s in scores.items():
            x = LEFT + (c - .5) * WIDE
            if s < -WIN / 2:
                out.append(f'<g class="up" style="--b:0px">{badge(x, base - 18, False, 15)}</g>')
                continue
            tall = 62 if s > WIN / 2 else 10 + 42 * (s - low) / span
            face, side = ("#62cbff", "#2c82b4") if c == last["reply"] else ("#5b60ea", "#3a3ecb")
            out.append(f'<g transform="translate({n(x)} {base})"><g class="up"><path fill="{side}" d="M28 {n(-tall)}l5 5V5h-56l-5-5z"/><path fill="{face}" d="M-28 {n(-tall)}h56V0h-56z"/></g></g>')
        style.append("@keyframes up{from{transform:scaleY(0)}}.up{animation:up .5s 1.4s cubic-bezier(.2,.7,.3,1.2) both}")
    # the two players
    style.append("@keyframes lens{0%,100%{transform:none}30%,70%{transform:rotate(-34deg)}}.lens{animation:lens 1.1s 1.2s ease-in-out}"
                 "@keyframes hop{0%,100%{transform:none}50%{transform:translateY(-14px)}}.glad{animation:hop .5s 3s 6 ease-in-out}.idle{}")
    out.append(shadow(70, 452, 44) + robot("Developer", 70, 452, 1.7, look=(.9, -.2), body="glad" if result == "visitors" else "idle"))
    out.append(shadow(926, 452, 44) + robot("Tester", 926, 452, 1.7, look=(-.9, -.2), flip=True, arm="lens", body="glad" if result == "tester" else "idle"))
    corners = f'<clipPath id="card"><path d="M0 0H{W}V{H - 16}a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16z"/></clipPath>'
    return picture(W, H, f'{corners}<g clip-path="url(#card)">{"".join(out)}</g>', "".join(style), describe(state), 0)


def button(col):
    """A yellow button above a column, or an empty place when the column is full."""
    digit = [{**b, "size": 5.2} for b in spell(str(col), 0, 0, 5.2)]
    left = min(b["x"] for b in digit) + max(b["x"] for b in digit)
    ink = "".join(f'M{n(b["x"] - left / 2 + 50 - 2.6)} {n(b["y"] + 14 - 2.6)}h5.3v5.3h-5.3z' for b in digit)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 88" width="100" height="88"><path fill="{ULTRA}" d="M0 0h100v88H0z"/>'
            f'<rect x="7" y="13" width="86" height="66" rx="7" fill="#a98600"/><rect x="7" y="6" width="86" height="66" rx="7" fill="#ffcc00"/>'
            f'<path fill="{INK}" d="{ink}"/><path d="M42 61h16l-8 7z" fill="{INK}"/></svg>\n')


def blank(width, corner=""):
    shape = {"left": f"M16 0H{width}V88H0V16A16 16 0 0 1 16 0z", "right": f"M0 0H{width - 16}A16 16 0 0 1 {width} 16V88H0z", "": f"M0 0H{width}V88H0z"}[corner]
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 88" width="{width}" height="88"><path fill="{ULTRA}" d="{shape}"/></svg>\n'


# ---- the words on the page ----
def describe(state):
    """The board in words, for people who cannot see it."""
    level, columns = replay(state["moves"]), []
    for c in range(COLS):
        pile = ["yellow" if level[0] & bit(c, r) else "blue" for r in range(height(sum(level), c))]
        columns.append(f"column {c + 1}: {', '.join(pile) or 'empty'}")
    return "The board from the bottom up. " + "; ".join(columns) + "."


def section(state):
    """The part of the README between the two markers."""
    full = [c for c in range(1, 8) if height(sum(replay(state["moves"])), c - 1) == ROWS and not over(state["moves"])]
    ask = "Press%20Create%20below%20to%20drop%20your%20block.%20The%20robot%20answers%20here%20in%20about%20half%20a%20minute."
    row = '<img src="game/left.svg" width="15%" align="top" alt="">'
    for c in range(1, 8):
        row += (f'<img src="game/full.svg" width="10%" align="top" alt="Column {c} is full">' if c in full else
                f'<a href="{PAGE}/abhigyan24-ops/issues/new?title=drop%20{c}&body={ask}"><img src="game/{c}.svg" width="10%" align="top" alt="Drop a block in column {c}"></a>')
    row += '<img src="game/right.svg" width="15%" align="top" alt="">'
    last, result = state["last"], over(state["moves"])
    tally = f"**Visitors {state['visitors']}, robot {state['tester']}**" + (f", {state['draws']} drawn" if state["draws"] else "") + "."
    news = "Nobody has played yet. The first block is yours."
    if last:
        news = f"[{last['player']}](https://github.com/{last['player']}) played column {last['column']}."
        if last["reply"]:
            news += f" The robot answered in column {last['reply']}: “{last['why']}”"
        news += {"visitors": " **The visitors won.** Your block starts a new game.", "tester": " **The robot won.** Your block starts a new game.",
                 "draw": " **A draw.** Your block starts a new game.", None: " It's your move."}[result]
    return (f'<p>{row}<br><img src="game/board-{state["turns"]}.svg" width="100%" align="top" alt="{describe(state)}"></p>\n\n{news}\n\n{tally}')


def rewrite(readme, state):
    start, end = "<!-- board -->", "<!-- /board -->"
    before, rest = readme.split(start, 1)
    return f"{before}{start}\n{section(state)}\n{end}{rest.split(end, 1)[1]}"


def setup():
    """Draws the buttons and an empty board. Run once, by hand: python -c "import play; play.setup()"."""
    files = {f"{c}.svg": button(c) for c in range(1, 8)}
    files |= {"full.svg": blank(100), "left.svg": blank(150, "left"), "right.svg": blank(150, "right")}
    for name, svg in files.items():
        (GAME / name).write_text(svg, encoding="utf-8", newline="\n")
    save(json.loads(json.dumps(NEW)))


def save(state):
    """Every turn gets a new file name, because GitHub keeps showing an old picture for a few minutes."""
    for old in GAME.glob("board-*.svg"):
        old.unlink()
    write = lambda path, words: path.write_text(words, encoding="utf-8", newline="\n")
    write(GAME / f"board-{state['turns']}.svg", draw(state))
    write(GAME / "state.json", json.dumps(state, indent=1) + "\n")
    write(README, rewrite(README.read_text(encoding="utf-8"), state))


# ---- inside the GitHub Action ----
def asked(title):
    """The column in an issue title such as "drop 4", or None. Nothing else in the issue is read."""
    found = re.fullmatch(r"\s*drop ([1-7])\s*", title, re.IGNORECASE | re.ASCII)
    return int(found.group(1)) if found else None


def gh(*args):
    return subprocess.run(["gh", *args], check=True, capture_output=True, text=True, encoding="utf-8").stdout


def git(*args):
    subprocess.run(["git", *args], check=True, cwd=ROOT)


def main():
    repo, number = os.environ["GITHUB_REPOSITORY"], os.environ["ISSUE"]
    # every open move, oldest first: a run that GitHub skipped is caught up by the next one
    waiting = {i["number"]: i for i in json.loads(gh("api", f"repos/{repo}/issues?state=open&sort=created&direction=asc&per_page=50"))}
    waiting[int(number)] = json.loads(gh("api", f"repos/{repo}/issues/{number}"))
    state, replies = json.loads((GAME / "state.json").read_text(encoding="utf-8")), {}
    for key, issue in sorted(waiting.items()):
        col = asked(issue["title"])
        if issue["state"] != "open" or "pull_request" in issue or col is None:
            continue
        if key in state["answered"]:
            replies[key] = f"This block is on the board already. [See it]({PAGE})"
            continue
        replies[key] = turn(state, col, issue["user"]["login"])
        state["answered"] = (state["answered"] + [key])[-50:]
    if not replies:
        return
    save(state)
    git("config", "user.name", "github-actions[bot]")
    git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com")
    git("add", "game", "README.md")
    if subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=ROOT).returncode:
        git("commit", "-m", f"Play turn {state['turns']}")
        git("push")
    for key, words in replies.items():
        gh("issue", "comment", str(key), "--repo", repo, "--body", words)
        gh("issue", "close", str(key), "--repo", repo)


if __name__ == "__main__":
    main()
