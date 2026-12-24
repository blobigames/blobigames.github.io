"""Fail if two games share a name, link, picture or text (usually a copied line that was not changed)."""
import json, sys

seen, errors = {}, []
for section in json.load(open("games.json", encoding="utf-8"))["sections"]:
    for game in section["games"]:
        for key in ("name", "link", "image", "text"):
            other = seen.setdefault((key, game[key]), game["name"])
            if other is not game["name"]:
                errors.append(f'::error file=games.json::"{game["name"]}" has the same {key} as "{other}": {game[key]}')
print("\n".join(errors) or "games.json OK")
sys.exit(bool(errors))
