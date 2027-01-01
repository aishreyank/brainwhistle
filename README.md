# Brainwhistle

A brain-training app for iPhone. Each day it stacks up a few short games, and every game gets harder or easier as you play.

| Game | Skill | What you do |
|---|---|---|
| Lanterns | Memory | Repeat the order in which lanterns light up |
| Bellwether | Attention | Keep track of the sheep that rang |
| Odd Sardine | Speed | Find the fish that is different |
| Left Luggage | Flexibility | Work out a sorting rule, then notice when it changes |
| Make Weight | Problem solving | Pick weights that add up exactly |
| Printer's Pie | Language | Put spilled letters back into a word |
| Turnkey | Spatial | Match a key that has been turned |
| Name Drop | Names | Meet people, then put a name to each face |
| Small Talk | People | Remember who said what, then find their face |

It is a plain web app: no build step, no accounts, no tracking. Progress stays on the phone.

## Run it on a Mac

    python3 -m http.server 8000

Then open http://localhost:8000.

## Test it

    node --test tests/core.test.js tests/games.test.js

## Release a change

1. Raise the number in `VERSION` at the top of `sw.js`. Phones only fetch new files when it changes.
2. Commit and push to `main`. GitHub Pages puts it online at https://aishreyank.github.io/brainwhistle/ a minute or so later.
3. On the phone, open the app once to download the update. It shows the next time it is opened.

## Privacy and licences

The app collects nothing; see `privacy.html`. The fonts are under the SIL Open Font License; see `font-licence.txt`.

## Where things are

- `js/core.js`: levels, daily plan, streaks, saving, backups, sound
- `js/play.js`: runs a round (timer, pause, scoring, difficulty)
- `js/people.js`: the names, facts and drawn faces for the two people games (all made up)
- `js/games/`: one file per game. Each level's settings are in a short table near the top
- `js/app.js`: the screens
- `js/cloud.js`: used only when the app runs as a page on claude.ai, to save progress privately there
