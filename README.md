# Those Are the Terms

**Department of Public Happiness**
*A perfect society. An imperfect job. Your signature is required.*

## Project overview

*Those Are the Terms* is an original educational browser game about **Resistance, Refusal, and Repair**. You play Employee 017, a new junior officer in the Department of Public Happiness in the prosperous city of Concord. Over six case files, routine paperwork slowly reveals what the city's official happiness costs, and who pays for it. At the end of the shift you decide what to do with what you know.

A full playthrough takes about 3 to 5 minutes. It is plain HTML, CSS, and JavaScript: no frameworks, no build step, no internet connection, no tracking, and no data collection.

Created by Victor Wang for the University RRR Final Project. It is inspired by *Papers, Please* and Ursula K. Le Guin's *The Ones Who Walk Away from Omelas*, but it uses no assets, characters, art, music, or text from either work.

## How to play

Open `index.html` in any modern browser (Chrome, Firefox, Safari, or Edge). That's all. Everything is controlled with the mouse, or with **Tab** and **Enter** on the keyboard.

## How to run it from VS Code (optional)

- **Simplest way:** right-click `index.html` in the Explorer, choose **Reveal in Finder** (or **Reveal in File Explorer**), and double-click the file.
- **With Live Server (optional):** install the *Live Server* extension, right-click `index.html`, and choose **Open with Live Server**. The page reloads automatically whenever you save a file. You don't need this extension for the game to work.

## How to deploy with GitHub Pages

1. Create a GitHub repository.
2. Commit the four project files (`index.html`, `style.css`, `game.js`, `README.md`).
3. Push them to the `main` branch.
4. Open the repository's **Settings**.
5. Open **Pages**.
6. Under *Build and deployment*, select **Deploy from a branch**.
7. Select the `main` branch and the `/ (root)` folder.
8. Click **Save**. After a minute or two, use the published URL (`https://<username>.github.io/<repository>/`).

## How to customize the game

All story content is in **Part 1: Story Data** at the top of `game.js`. You can change it without touching the game logic.

| What you want to change | Where it is in `game.js` |
|---|---|
| Starting happiness, credits, evidence, solidarity | `STARTING_STATS` |
| Rent warning threshold | `RENT_THRESHOLD` |
| Evidence/solidarity needed for the "broad support" endings | `SUPPORT_THRESHOLD` (default: 3 and 3) |
| The three regulations | `REGULATIONS` |
| The six cases: requests, memos, bulletins, choices, stat effects, consequence text, stamps | `CASES` |
| Employee 026's private message after Case 03 | `COLLEAGUE_MESSAGE` |
| Footnotes that appear under the happiness score | `HAPPINESS_FOOTNOTES` |
| The four final options | `FINAL_OPTIONS` |
| The repair-stage reforms, plus their outcomes and open questions | `REFORMS` |
| Ending titles, narratives, closing lines, reflection questions | `ENDINGS` |
| Personalized ending lines and how variations are chosen | `buildEnding()` in Part 2 |
| Debrief sections, discussion questions, reading list | `DEBRIEF`, `DISCUSSION_QUESTIONS`, `READINGS`, `FURTHER_CONNECTIONS` |

Each case choice looks like this:

```js
{
  label: "Approve the festival budget",
  summary: "Approved festival budget",          // shown in the end-of-game timeline
  effects: { happiness: 6, credits: 12, evidence: 0, solidarity: 0 },
  consequence: "The festival receives its funding. ...",
  stamp: "Approved",
  tone: "green",                                // green | amber | red = administrative status only
  category: "compliance"
}
```

Colors are CSS custom properties at the top of `style.css`.

## Educational purpose: the three Rs

- **Refusal:** *What will you no longer participate in?* The player can deny instructions, withhold a signature, or resign. The game shows that withdrawal is a real act of conscience, but that "the terms remain" without you. (Fromm, Le Guin)
- **Resistance:** *What can people challenge together?* The game separates private disagreement from preserved evidence, individual objections, and collective action. Evidence and Solidarity only become visible once the player learns they are not alone. Resistance is never promised to win. (Grint, McBay, Ahmed)
- **Repair:** *What should exist instead?* In the repair stage the player rewrites the rulebook. Ending the confinement is always on the table, and the player has to choose which institutions would stop it from happening again. The ending leaves the future open and names the questions the proposal has not settled. (Camus, Ober, Aristotle)

Some design rules the game follows: there is no morality meter. The happiness score measures only what the institution chooses to count. Compliant choices pay better, because financial insecurity is real. Stamp colors describe administrative status, not ethics. No final option is ever locked.

## Suggested 10-minute presentation

- **Minute 0–1:** Introduce the game without revealing the twist. ("You've just been hired by a very happy city.")
- **Minute 1–5:** Play through the cases with the class. Let the room vote on each decision.
- **Minute 5–6:** Reveal the final decision and select an ending.
- **Minute 6–8:** Explain refusal, resistance, and repair using the *Beyond the Desk* screen.
- **Minute 8–10:** Discuss the ethical dilemmas and course connections, using the three discussion questions on screen and the *Ideas behind the game* panel.

Tip: to replay in front of the class, use **Restart shift** in the top-right corner. It asks for confirmation before clearing progress.
