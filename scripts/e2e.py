"""End-to-end smoke test in headless Chrome (Playwright).

Starts a static server, clicks through all views, plays book and non-book moves
in training and checks for JavaScript errors. Usage: npm run e2e
Screenshots are written to /tmp/schach-e2e/.
"""
import contextlib
import functools
import http.server
import os
import pathlib
import sys
import json
import subprocess
import threading

from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = pathlib.Path("/tmp/schach-e2e")
SHOTS.mkdir(exist_ok=True)
PORT = 8765
BASE = f"http://localhost:{PORT}/"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".wasm": "application/wasm",
                      ".webmanifest": "application/manifest+json"}

    def log_message(self, *args):
        pass


@contextlib.contextmanager
def server():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer(("localhost", PORT), handler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    try:
        yield
    finally:
        httpd.shutdown()


def board_move(page, frm, to):
    page.wait_for_selector(".board-col .board[data-input]", timeout=60000)
    page.click(f".board-col rect[data-square='{frm}']")
    page.click(f".board-col rect[data-square='{to}']")
    page.wait_for_timeout(400)  # let the move animation finish, like a human would


def tree_moves():
    """id -> {children: [ids], move: {from,to}} from the real opening tree (via Node)."""
    js = ("import('./src/core/tree.js').then(async ({buildIndex}) => {"
          "const i = buildIndex((await import('./data/openings.js')).default);"
          "const o = {}; for (const id of i.ids()) o[id] = {children: i.children(id), move: i.moveOf(id)};"
          "console.log(JSON.stringify(o)); })")
    out = subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def exercise_solutions():
    out = subprocess.run(["node", "scripts/exercise-solutions.mjs"], cwd=ROOT, capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def square(page, sq):
    page.click(f".board-col rect[data-square='{sq}']")


def play_lesson(page, route, solutions, wrong_first=False):
    """Solves a whole lesson; optionally plays a wrong move first and takes it back."""
    page.goto(BASE + route)
    page.get_by_role("button", name="Los geht’s ▶").click()
    count = 0
    while True:
        page.wait_for_timeout(300)
        key = page.locator("#app").get_attribute("data-exercise")
        if key == "summary":
            return count
        sol = solutions[key]
        kind = key.split(":")[0]
        if wrong_first and kind in ("why", "idea", "trap"):
            for frm, to in [("a2", "a3"), ("h2", "h3"), ("a7", "a6"), ("h7", "h6"), ("b2", "b3"), ("g7", "g6")]:
                if {"from": frm, "to": to} in sol.get("moves", []):
                    continue
                page.wait_for_selector(".board-col .board[data-input]", timeout=20000)
                square(page, frm); square(page, to)
                page.wait_for_timeout(400)
                if page.locator(".feedback-inline.bad").count():
                    break
            page.get_by_role("button", name="↶ Zurück").click()
            expect(page.locator(".feedback-inline")).to_contain_text("Zurückgenommen")
        if "moves" in sol:
            for m in sol["moves"]:
                page.wait_for_selector(".board-col .board[data-input]", timeout=20000)
                square(page, m["from"]); square(page, m["to"])
                if m.get("promotion"):
                    page.click(f".board-col rect.promotion-dialog-button[data-piece='{m['promotion']}']")
                page.wait_for_timeout(900)
            while kind == "why" and not page.locator(".solution").count():
                page.locator(".choice:not([disabled])").first.click()
                page.wait_for_timeout(200)
        elif "squares" in sol:
            page.wait_for_selector(".board-col .board[data-select]", timeout=20000)
            square(page, sol["squares"][0]); square(page, sol["squares"][1])
        else:
            page.locator(".choice", has_text=sol["choice"][:40]).click()
        expect(page.locator(".solution")).to_be_visible(timeout=60000)
        count += 1
        page.get_by_role("button", name="Weiter ▶").click()


def play_full_line(page, opening_id, color, tree):
    """Plays a complete training line, always choosing the first book move."""
    from urllib.parse import quote
    page.goto(BASE + f"#/training/{quote(opening_id)}/{color}")
    path = opening_id.split(" ")
    for _ in range(60):
        page.wait_for_function("() => ['Du bist am Zug', 'Linie geschafft'].includes(document.querySelector('.status').textContent)", timeout=10000)
        if page.locator(".status").text_content() == "Linie geschafft":
            return
        node = page.locator("#app").get_attribute("data-node")
        kids = tree[node]["children"]
        ply = len(node.split(" ")) if node else 0
        target = " ".join(path[: ply + 1]) if ply < len(path) else kids[0]
        m = tree[target]["move"]
        board_move(page, m["from"], m["to"])
        expect(page.locator(".feedback .verdict").first).to_contain_text("Richtig")
    raise AssertionError("Linie endet nicht")


def run():
    tree = tree_moves()
    solutions = exercise_solutions()
    errors = []
    with server(), sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), headless=True)
        for name, viewport in [("desktop", {"width": 1280, "height": 900}), ("mobile", {"width": 390, "height": 844})]:
            page = browser.new_page(viewport=viewport)
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            page.goto(BASE)
            expect(page.locator("h1")).to_contain_text("Schacheröffnungen")
            page.screenshot(path=SHOTS / f"{name}-home.png", full_page=True)

            page.goto(BASE + "#/grundlagen")
            expect(page.locator("h1")).to_have_text("Grundlagen auffrischen")
            expect(page.locator(".mini-board svg").first).to_be_visible()
            page.screenshot(path=SHOTS / f"{name}-grundlagen.png")

            # Explore: click 1.e4 then 1...c5 via continuation buttons
            page.goto(BASE + "#/entdecken")
            page.locator(".cont", has_text="1.e4").click()
            page.locator(".cont", has_text="Sizilianische").click()
            expect(page.locator(".explain h2")).to_contain_text("Sizilianische Verteidigung")
            assert "e4%20c5" in page.url, page.url
            # move on the board: 2.Sf3
            board_move(page, "g1", "f3")
            expect(page.locator(".explain h2")).to_contain_text("2.Sf3")
            # off-book move on the board: 2...h5
            board_move(page, "h7", "h5")
            try:
                expect(page.locator(".feedback .verdict")).to_contain_text("2…h5 ist nicht in der Datenbank")
            except AssertionError:
                page.screenshot(path=SHOTS / f"FAIL-{name}.png")
                print("FAIL in", name, page.locator(".status").text_content())
                print(page.evaluate("() => { const b = document.querySelector('.board-col .board[data-input]')?.__cm; const all=[...document.querySelectorAll('div.board')].length; return b ? [b.state.inputWhiteEnabled, b.state.inputBlackEnabled, !!b.state.moveInputCallback, b.view.visualMoveInput.moveInputState, b.getPiece('h7'), b.getPiece('h5'), all, location.hash] : ['noboard', all]; }"))

                raise
            expect(page.locator(".feedback")).to_contain_text("Stockfish aus Sicht von", timeout=60000)
            page.screenshot(path=SHOTS / f"{name}-explore-offbook.png")
            page.get_by_text("Zurück zur Theorie").click()

            # Learn mode: step through the Italian main line
            page.goto(BASE + "#/lernen/e4%20e5%20Nf3%20Nc6%20Bc4")
            expect(page.locator(".crumb")).to_contain_text("Lernmodus: Italienische Partie")
            for _ in range(5):
                page.get_by_role("button", name="Weiter ▶").click()
            expect(page.locator(".explain h2")).to_contain_text("3.Lc4")
            expect(page.locator(".explain")).not_to_contain_text("[object")
            page.wait_for_timeout(500)
            page.screenshot(path=SHOTS / f"{name}-learn.png", full_page=True)
            if name == "desktop":
                # tappable square: highlights it on the main board
                page.locator(".explain .chip.sq", has_text="f7").first.click()
                expect(page.locator(".board-col .mk-flash")).to_have_count(1)
                # tappable move sequence: preview on the board, then back
                page.locator(".explain .chip.ln").first.click()
                expect(page.locator(".board-col .preview-bar")).to_be_visible()
                page.wait_for_timeout(1500)
                page.screenshot(path=SHOTS / f"{name}-preview.png")
                page.get_by_role("button", name="✕ Zurück zur Stellung").click()
                expect(page.locator(".board-col .preview-bar")).to_be_hidden()
                expect(page.locator(".status")).to_have_text("Schwarz ist am Zug")
            else:
                # phones: a mini board opens right below the paragraph, with the move in words
                page.locator(".explain .chip.sq", has_text="f7").first.click()
                expect(page.locator(".inline-board .inline-caption")).to_contain_text("Feld f7")
                page.locator(".explain .chip.ln").first.click()
                expect(page.locator(".inline-board")).to_have_count(1)
                expect(page.locator(".inline-board .inline-caption")).to_contain_text("zieht", timeout=5000)
                page.screenshot(path=SHOTS / f"{name}-inline.png", full_page=True)
                page.get_by_role("button", name="Schließen").click()
                expect(page.locator(".inline-board")).to_have_count(0)

            # Plan diagram in the opening card
            page.goto(BASE + "#/entdecken/e4%20e5%20Nf3%20Nc6%20Bb5")
            page.locator("summary", has_text="Typische Pläne").click()
            expect(page.locator(".plan-diagram .plan-board svg")).to_be_visible()
            page.locator(".plan-tabs button", has_text="Tschigorin").click()
            expect(page.locator(".plan-text h4")).to_have_text("Tschigorin: …Sa5 und …c5")
            page.screenshot(path=SHOTS / f"{name}-plans.png", full_page=True)

            # Training as White in the Italian
            page.goto(BASE + "#/training/e4%20e5%20Nf3%20Nc6%20Bc4/w")
            expect(page.locator(".status")).to_have_text("Du bist am Zug")
            board_move(page, "e2", "e4")
            expect(page.locator(".feedback .verdict")).to_contain_text("Richtig: 1.e4")
            expect(page.locator(".status")).to_have_text("Du bist am Zug", timeout=5000)
            # wrong move: 2.Bc4 is book but not this path? 2.Lc4 not in tree -> not-book
            board_move(page, "f1", "c4")
            expect(page.locator(".feedback .verdict")).to_contain_text("2.Lc4 ist nicht die Theorie")
            expect(page.locator(".feedback")).not_to_contain_text("bewertet deinen Zug", timeout=60000)
            page.screenshot(path=SHOTS / f"{name}-train-mistake.png", full_page=True)
            page.get_by_role("button", name="💡 Tipp").click()
            expect(page.locator(".feedback .verdict")).to_contain_text("Tipp: 2.Sf3")
            board_move(page, "g1", "f3")
            expect(page.locator(".feedback .verdict")).to_contain_text("Richtig: 2.Sf3")
            expect(page.locator(".status")).to_have_text("Du bist am Zug", timeout=5000)
            board_move(page, "f1", "c4")
            expect(page.locator(".feedback .verdict")).to_contain_text("Richtig: 3.Lc4")
            page.screenshot(path=SHOTS / f"{name}-train-ok.png", full_page=True)

            # Complete lines as both colours, incl. end-of-line card
            play_full_line(page, "d4 d5 c4", "w", tree)
            expect(page.locator(".feedback.good").last).to_contain_text("Linie fehlerfrei geschafft")
            page.wait_for_timeout(600)
            page.screenshot(path=SHOTS / f"{name}-train-end.png", full_page=True)
            play_full_line(page, "e4 c5", "b", tree)
            expect(page.get_by_role("button", name="↻ Nächste Linie")).to_be_visible()

            # Other-opening detection: train Spanish, play 3.Lc4
            page.goto(BASE + "#/training/e4%20e5%20Nf3%20Nc6%20Bb5/w")
            board_move(page, "e2", "e4")
            expect(page.locator(".status")).to_have_text("Du bist am Zug", timeout=5000)
            board_move(page, "g1", "f3")
            expect(page.locator(".status")).to_have_text("Du bist am Zug", timeout=5000)
            board_move(page, "f1", "c4")
            expect(page.locator(".feedback .verdict")).to_contain_text("auch Theorie")

            # Training: take back and browse earlier positions
            page.goto(BASE + "#/training/e4%20e5%20Nf3%20Nc6%20Bc4/w")
            board_move(page, "e2", "e4")
            expect(page.locator(".status")).to_have_text("Du bist am Zug", timeout=5000)
            assert page.locator("#app").get_attribute("data-node") == "e4 e5"
            page.get_by_role("button", name="↶ Zurück").click()
            expect(page.locator(".feedback .verdict")).to_contain_text("Zug zurückgenommen")
            assert page.locator("#app").get_attribute("data-node") == ""
            board_move(page, "e2", "e4")
            expect(page.locator(".status")).to_have_text("Du bist am Zug", timeout=5000)
            page.get_by_role("button", name="Stellung davor ansehen").click()
            expect(page.locator(".feedback.info .verdict")).to_contain_text("Rückblick: 1.e4")
            page.get_by_role("button", name="▶▶ Zurück zur Partie").click()
            expect(page.locator(".status")).to_have_text("Du bist am Zug")

            # Learning path: lessons of every exercise type, incl. wrong moves, takebacks, promotion
            page.goto(BASE + "#/pfad")
            expect(page.locator("h1")).to_have_text("Lernpfad")
            page.screenshot(path=SHOTS / f"{name}-path.png", full_page=True)
            assert play_lesson(page, "#/lektion/d4%20d5%20c4/b/varianten", solutions, wrong_first=(name == "desktop")) > 0
            expect(page.locator(".card .verdict")).to_contain_text("%")
            page.screenshot(path=SHOTS / f"{name}-lesson-summary.png", full_page=True)
            assert play_lesson(page, "#/lektion/e4%20e5%20Nf3%20Nc6%20Bc4/w/idee", solutions) >= 3
            expect(page.locator(".card .verdict")).to_contain_text("Bestanden")
            page.goto(BASE + "#/pfad")
            expect(page.locator(".stage.done").first).to_be_visible()

            # Sandbox: both sides move, take back, engine lines, threat
            page.goto(BASE + "#/sandbox")
            board_move(page, "e2", "e4")
            board_move(page, "e7", "e5")
            expect(page.locator(".info-col")).to_contain_text("Offene Spiele")
            page.get_by_role("button", name="Zug zurück").click()
            expect(page.locator(".moves button.future")).to_have_count(1)
            page.wait_for_selector(".board-col .board[data-input='b']")
            board_move(page, "c7", "c5")
            expect(page.locator(".info-col")).to_contain_text("Sizilianische Verteidigung")
            expect(page.locator(".pv-list li")).to_have_count(3, timeout=60000)
            page.get_by_role("button", name="⚠ Was droht?").click()
            expect(page.locator(".info-col")).to_contain_text("droht", timeout=60000)
            page.screenshot(path=SHOTS / f"{name}-sandbox.png", full_page=True)

            # Commented game, with the Claude API mocked (no real key, no network)
            calls = []
            def fake_claude(route):
                calls.append(route.request.headers.get("x-api-key"))
                route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"},
                              body=json.dumps({"content": [{"type": "text", "text": "Testkommentar vom Trainer."}]}))
            page.route("https://api.anthropic.com/**", fake_claude)
            page.goto(BASE + "#/partie/e4%20e5%20Nf3%20Nc6%20Bc4/w")
            page.locator("summary", has_text="Trainer-Kommentare").click()
            page.fill("input[type=password]", "e2e-dummy-" + "x" * 30)
            page.get_by_role("button", name="Speichern").click()
            page.wait_for_selector(".board-col .board[data-input='w']", timeout=60000)
            board_move(page, "e2", "e4")
            page.wait_for_function("document.querySelector('#app').dataset.plies === '2'", timeout=60000)
            page.wait_for_selector(".board-col .board[data-input='w']", timeout=60000)
            board_move(page, "h2", "h4")
            page.wait_for_function("document.querySelector('#app').dataset.plies === '4'", timeout=60000)
            page.locator(".game-moves button").nth(2).click()
            expect(page.locator(".comment-card .verdict")).to_contain_text("2.h4", timeout=60000)
            if page.locator(".llm-text").count() == 0:
                page.get_by_role("button", name="🤖 Trainer-Kommentar (Claude)").click()
            expect(page.locator(".llm-text")).to_contain_text("Testkommentar", timeout=10000)
            assert calls and calls[0].startswith("e2e-dummy-"), calls
            page.screenshot(path=SHOTS / f"{name}-game.png", full_page=True)
            page.get_by_role("button", name="↶ Zurück").click()
            page.wait_for_function("document.querySelector('#app').dataset.plies === '2'", timeout=10000)
            page.unroute("https://api.anthropic.com/**")
            page.evaluate("localStorage.removeItem('schach.claudeKey')")

            # Play against the engine
            page.goto(BASE + "#/spielen/w/" + "rnbqkbnr%2Fpppppppp%2F8%2F8%2F8%2F8%2FPPPPPPPP%2FRNBQKBNR%20w%20KQkq%20-%200%201")
            board_move(page, "d2", "d4")
            expect(page.locator(".status")).to_have_text("Du bist am Zug", timeout=60000)
            expect(page.locator(".card", has_text="Partieverlauf")).to_contain_text("1.d4")
            page.screenshot(path=SHOTS / f"{name}-play.png")

            # Progress page reflects training
            page.goto(BASE + "#/statistik")
            expect(page.locator("table.stats")).to_contain_text("Italienische Partie")
            page.screenshot(path=SHOTS / f"{name}-stats.png", full_page=True)

            page.goto(BASE + "#/training")
            expect(page.locator(".opening-card").first).to_be_visible()
            page.screenshot(path=SHOTS / f"{name}-train-setup.png", full_page=True)
            page.close()
        browser.close()

    if errors:
        print("\n".join(errors))
        sys.exit(1)
    print("E2E ok, screenshots in", SHOTS)


if __name__ == "__main__":
    run()
