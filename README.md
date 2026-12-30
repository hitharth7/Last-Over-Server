# The Last Over — Stadium Edition

**Chase 18 runs in six balls** in this browser-based cricket trivia game. Each ball gives you 25 seconds to name a player. Rarer correct answers score more runs, so the first name that comes to mind might only get you a single.

![The Last Over home screen with a floodlit cricket stadium and controls for the daily chase and practice](docs/stadium.png)

## Quick start

With **Node.js 20 or newer** installed, run these commands. The game uses only built-in Node modules and browser APIs. There is no install or build step.

```sh
git clone https://github.com/hitharth7/Last-Over-Server.git
cd Last-Over-Server
node server.cjs
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080) and choose **Start daily chase** or **Practice**. Press `Ctrl+C` in the terminal to stop the server. If port 8080 is busy, run `PORT=3000 node server.cjs` on macOS or Linux and open [http://127.0.0.1:3000](http://127.0.0.1:3000).

For solo play without Node.js, open [dist/index.html](dist/index.html) from your local copy in a browser. Rarity scores will use that browser’s picks.

## How to play

1. **Read the prompt.** The first ball is a broad question, such as “Who was in either Mumbai Indians squad?” for the 2024 and 2025 IPL seasons. A tougher question appears on ball four, five or six.
2. **Name a player.** Enter a full name or a unique surname and press **Enter** or **Play shot**. Spelling suggestions search the whole player bank, so a suggestion can still be wrong for the current question.
3. **Keep guessing.** A miss leaves the clock running and costs nothing. The first correct answer ends the ball. Skipping or running out of time scores zero.
4. **Time your boundary call.** Once per over, you can double a four to eight or a six to twelve. A smaller hit scores zero. A wrong guess keeps the call active while you try again.

Reach 18 to win immediately. A score of 17 after six balls is a tie. Open **Scorecard** to review the accepted answers and copy your result.

<details>
<summary>Keyboard controls, replays and saved games</summary>

- Press **↑** to focus the first suggestion, **Tab** to move between suggestions and **Enter** to fill the answer box. Press **Enter** again to submit. **Esc** dismisses suggestions.
- Choose **Play again** to draw six fresh prompts. **Stats** keeps your completed scores. **Last scorecard** shows your latest completed daily chase until you start another.
- To replace an unfinished daily game, choose **The Last Over** → **Restart chase** → **Start new chase**. Choose **Resume daily** to continue instead. Leaving the game does not pause the clock.
- Daily and practice games draw from the same 162-question rotation in each browser. The first daily draw uses the date and your remaining questions. Later draws that day are random. The daily chase resets at midnight in India (IST).

</details>

## Play on the same Wi-Fi

To share answer popularity across devices, start one server on a trusted local network. On macOS or Linux, run the following command.

```sh
HOST=0.0.0.0 node server.cjs
```

On each device, open the host computer’s LAN address on port 8080, for example `http://192.168.1.42:8080`. Look for **Rarity • Shared server** on the home screen. Each browser keeps its own match, question rotation and stats. Only the popularity counts are shared.

> [!WARNING]
> Keep the server on a trusted network. Anyone who can reach it can submit picks. It has no authentication or anti-cheat protection.

## How rarity works

A correct answer earns **1, 2, 3, 4 or 6 runs**. The game scores your pick before adding it to the counts. For example, an empty pool rates Rohit Sharma at one run and Ashwani Kumar at six for the Mumbai Indians opener. As more people pick the same player, that answer can become worth fewer runs.

The browser checks guesses locally. For a correct answer it sends the question ID and player index to `POST /picks`. Typed text stays on the device. The server writes aggregate counts to `picks-v3.json`, which Git ignores. Repeat submissions count. If the server becomes unavailable, the game falls back to the browser’s own counts. The two sets of counts stay separate.

<details>
<summary>Scoring calculation</summary>

The first pick in an empty pool uses the player’s starting tier. After that, the engine adjusts starting weights using each player’s popularity across questions. It blends eight virtual picks distributed by those weights with the actual picks for the current question.

The engine compares the resulting probability with the probability of choosing uniformly among all valid answers. A ratio of 1 means the player is as popular as that equal-share baseline.

| Popularity relative to equal share | Runs |
| --- | ---: |
| 1.95× or higher | 1 |
| 1.14× to below 1.95× | 2 |
| 0.72× to below 1.14× | 3 |
| 0.39× to below 0.72× | 4 |
| Below 0.39× | 6 |

</details>

## Development

Run the test suite from the repository root.

```sh
node test.cjs
```

The tests cover answer matching, spelling suggestions, question rotation, scoring, timers, animations, replays and saved-game migration. They use mock browser drawing calls and an in-memory request handler, so you can run them without starting the server.

| File | Responsibility |
| --- | --- |
| [server.cjs](server.cjs) | Serves the game, handles picks and saves shared counts |
| [dist/index.html](dist/index.html) | Page structure and responsive styles |
| [dist/bank.js](dist/bank.js) | Questions, rosters, starting tiers, aliases and name suggestions |
| [dist/engine.js](dist/engine.js) | Question selection and rarity scoring |
| [dist/game.js](dist/game.js) | Match state, timers, scorecards and browser storage |
| [dist/ground.js](dist/ground.js) | Canvas stadium and shot animations |

The question bank covers men’s cricket, including listed squad reserves and replacements. Open **How to play** in the game for roster, record and award sources.

When editing the rotation, keep all six groups the same size and increment `rotationVersion` in `dist/game.js`. Keep archived questions in place to preserve old scorecards. If you change what an existing question ID means, use a new counts file and browser storage key.
