#!/usr/bin/env python3
"""Unit tests for C9 DraftMind GRID ingestion pipeline (synthetic fixtures only)."""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from ingest_grid import build_scouting_payload, load_lol_metadata


class TestIngestGrid(unittest.TestCase):
    def test_metadata_load_and_aggregation(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            meta = root / "meta"
            meta.mkdir()

            (meta / "games.csv").write_text(
                "title,series_id,game_id,game_number,map,patch,started_at,finished,winner_team_id,"
                "team1_id,team1_name,team1_side,team1_score,team2_id,team2_name,team2_side,team2_score,session,session_valid\n"
                "lol,100,g1,1,Summoner's Rift,15.2,2025-02-01T00:00:00Z,True,1,1,Cloud9 Kia,blue,15,2,FlyQuest,red,8,1,True\n"
                "lol,100,g2,2,Summoner's Rift,15.2,2025-02-01T01:00:00Z,True,2,1,Cloud9 Kia,red,9,2,FlyQuest,blue,14,1,True\n"
                "lol,100,g3,3,Summoner's Rift,15.2,2025-02-01T02:00:00Z,True,1,1,Cloud9 Kia,blue,18,2,FlyQuest,red,10,1,True\n"
                "lol,100,g_bad,4,Summoner's Rift,15.2,2025-02-01T03:00:00Z,True,2,1,Cloud9 Kia,red,0,2,FlyQuest,blue,0,1,False\n",
                encoding="utf-8",
            )
            (meta / "rosters.csv").write_text(
                "title,series_id,game_id,game_number,team_id,team_name,side,player_id,player_name,character_id,character_name,participation_status,session\n"
                "lol,100,g1,1,1,Cloud9 Kia,blue,p1,Blaber,c1,Sejuani,active,1\n"
                "lol,100,g2,2,1,Cloud9 Kia,red,p1,Blaber,c2,Vi,active,1\n"
                "lol,100,g3,3,1,Cloud9 Kia,blue,p1,Blaber,c3,Maokai,active,1\n"
                "lol,100,g1,1,2,FlyQuest,red,p2,Inspired,c4,Viego,active,1\n",
                encoding="utf-8",
            )

            games, rosters = load_lol_metadata(root)
            self.assertEqual(len(games), 3)  # session_valid=False excluded
            payload = build_scouting_payload(games, rosters, {}, top_n_teams=5)
            self.assertEqual(payload["source"], "grid-local")
            self.assertEqual(payload["totalValidGames"], 3)
            self.assertEqual(payload["teams"][0]["name"], "Cloud9 Kia")
            self.assertEqual(payload["teams"][0]["blueWinrate"], 100.0)
            self.assertEqual(payload["teams"][0]["fearlessDeepWinrate"], 100.0)

    def test_cli_outputs_valid_json(self) -> None:
        script = Path(__file__).resolve().parent / "ingest_grid.py"
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            meta = root / "meta"
            meta.mkdir()
            (meta / "games.csv").write_text(
                "title,series_id,game_id,game_number,map,patch,started_at,finished,winner_team_id,"
                "team1_id,team1_name,team1_side,team1_score,team2_id,team2_name,team2_side,team2_score,session,session_valid\n"
                "lol,200,g1,1,Summoner's Rift,15.3,2025-03-01T00:00:00Z,True,1,1,Cloud9 Kia,blue,12,2,T1,red,5,1,True\n",
                encoding="utf-8",
            )
            (meta / "rosters.csv").write_text(
                "title,series_id,game_id,game_number,team_id,team_name,side,player_id,player_name,character_id,character_name,participation_status,session\n"
                "lol,200,g1,1,1,Cloud9 Kia,blue,p1,Thanatos,c1,K'Sante,active,1\n",
                encoding="utf-8",
            )
            out_file = root / "out" / "scouting.json"
            proc = subprocess.run(
                [sys.executable, str(script), "--data-dir", str(root), "--out", str(out_file)],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(proc.returncode, 0, proc.stderr)
            parsed = json.loads(out_file.read_text(encoding="utf-8"))
            self.assertEqual(parsed["totalValidGames"], 1)


if __name__ == "__main__":
    unittest.main()
