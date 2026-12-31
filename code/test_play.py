"""Run with: python -m unittest discover code"""
import copy
import random
import unittest

import play


def fresh():
    return copy.deepcopy(play.NEW)


class Rules(unittest.TestCase):
    def test_four_in_every_direction(self):
        self.assertEqual(len(play.LINES), 69)
        self.assertEqual(play.over("1212121"), "visitors")  # upright
        self.assertEqual(play.over("1122334"), "visitors")  # along the floor
        self.assertEqual(play.over("12233434474"), "visitors")  # sloping
        self.assertIsNone(play.over("121212"))

    def test_lines_do_not_wrap_round_the_top(self):
        side = play.bit(0, 4) | play.bit(0, 5) | play.bit(1, 0) | play.bit(1, 1)
        self.assertFalse(play.four(side))

    def test_a_full_board_without_four_is_a_draw(self):
        rnd = random.Random(1)
        for _ in range(3000):
            moves = ""
            while not play.over(moves):
                moves += str(rnd.choice(play.free(sum(play.replay(moves)))) + 1)
            if len(moves) == 42 and play.over(moves) == "draw":
                return
        self.fail("no draw came up")


class Robot(unittest.TestCase):
    def test_takes_a_win(self):
        col, _, why = play.decide("1727371")  # three blue blocks stand on column 7
        self.assertEqual((col, why), (7, "That completes four in a row."))

    def test_blocks_a_win(self):
        col, _, why = play.decide("12121")
        self.assertEqual(col, 1)
        self.assertIn("one block away", why)

    def test_admits_a_double_threat(self):
        col, _, why = play.decide("37475")  # 3, 4 and 5 are yellow with room on both sides
        self.assertIn(col, (2, 6))
        self.assertIn("columns 2 and 6", why)

    def test_only_plays_where_there_is_room(self):
        rnd = random.Random(7)
        for _ in range(25):
            state = fresh()
            for _ in range(21):
                room = play.free(sum(play.replay(state["moves"])))
                play.turn(state, rnd.choice(room) + 1, "someone")
                self.assertLessEqual(max(state["moves"].count(c) for c in "1234567"), 6)
                if play.over(state["moves"]):
                    break
            self.assertEqual(state["visitors"] + state["tester"] + state["draws"], 1)


class Page(unittest.TestCase):
    def test_reads_only_exact_titles(self):
        self.assertEqual([play.asked(t) for t in ("drop 4", " Drop 7 ", "drop 0", "drop 8", "drop 44", "drop 4; ls", "drop ٤", "hello")], [4, 7] + [None] * 6)

    def test_full_column_changes_nothing(self):
        state = {**fresh(), "moves": "111111"}
        self.assertIn("full", play.turn(state, 1, "someone"))
        self.assertEqual((state["moves"], state["turns"]), ("111111", 0))
        self.assertIn('alt="Column 1 is full"', play.section(state))

    def test_a_finished_game_starts_again(self):
        state = {**fresh(), "moves": "1212121"}
        play.turn(state, 4, "someone")
        self.assertEqual((state["moves"][0], len(state["moves"])), ("4", 2))

    def test_only_the_board_is_rewritten(self):
        state = fresh()
        play.turn(state, 4, "someone")
        page = play.rewrite("above\n<!-- board -->\nold\n<!-- /board -->\nbelow\n", state)
        self.assertTrue(page.startswith("above\n") and page.endswith("\nbelow\n") and "old" not in page and "board-1.svg" in page)
        self.assertEqual(page, play.rewrite(page, state))


if __name__ == "__main__":
    unittest.main()
