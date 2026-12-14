# Those Are the Terms

**Department of Public Happiness**
*A perfect society. An imperfect job. Your signature is required.*

## Project overview

*Those Are the Terms* is an original educational browser game about **Resistance, Refusal, and Repair**. You play Employee 017, a new junior officer in the Department of Public Happiness in the prosperous city of Concord. Over six case files, routine paperwork slowly reveals what the city's official happiness costs, and who pays for it. At the end of the shift you decide what to do with what you know.

**The central question:** would you accept a lower standard of living if your prosperity no longer depended on someone else's suffering?

### The storyline (spoilers)

Concord's cheap, reliable public services rest on the **Essential Service Program (ESP)**. It began decades ago as an emergency labor measure and became permanent once the city realized how cheap it was. ESP workers maintain sanitation, power, water and transit. They are low-paid and cannot leave without permission. They are classified as restricted residents, so they are left out of the happiness index. The government says ending the program would mean higher taxes and fewer services. The game treats those as official claims, not facts.

- **Cases 1–4** hint at the program: unusually low essential-service costs, an "Essential Service Program" productivity benchmark, restricted residential facilities, and a happiness report that excludes restricted residents.
- **Case 5, "The Cost of Prosperity,"** is the reveal. Resident 084 asks to be released after 18 years of compulsory service. You can deny the request, release this one person, or challenge the whole program.
- **Case 6:** colleagues ask you to join a collective request for an investigation.

A full playthrough takes about 3 to 5 minutes. It is plain HTML, CSS, and JavaScript: no frameworks, no build step, no internet connection, no tracking, and no data collection.

Created by Victor Wang for the University RRR Final Project. It is inspired by *Papers, Please* and Ursula K. Le Guin's *The Ones Who Walk Away from Omelas*, but it uses no assets, characters, art, music, or text from either work. Concord does not retell Omelas. It turns Le Guin's dilemma, a city whose happiness depends on one hidden person's misery, into a realistic economic arrangement.

## How to play

Open `index.html` in any modern browser (Chrome, Firefox, Safari, or Edge). That's all. Everything is controlled with the mouse, or with **Tab** and **Enter** on the keyboard.

### How a shift flows

1. **Orientation** and **six case files.** Each decision changes your stats and your Employee Status.
2. **End of shift: eligibility.** The screen shows your final stats and the four decisions. Each decision lists its requirements as MET or NOT MET. All four are always selectable.
3. **Final decision.** If you choose Repair, you first pick exactly two reforms.
4. **Illustrated ending.** A full-screen illustration, a short narrative and a closing line. It shows no numbers, and it waits for you to press **Continue**. Repair endings also list the two reforms you chose.
5. **Your shift in review.** Final stats, Employee Status, which requirements you met, a decision timeline, and reflection questions. You can copy a text summary from here.
6. **Beyond the Desk debrief.**

To replay, use **Restart shift** in the header or the restart button on the review screen. Every playthrough starts from a fresh state.

### Employee Status

The header shows how management currently rates you: **Trusted**, **Active**, **Under Review** or **Flagged**. This is the institution's opinion of you, not a moral score. Compliance raises it and refusal or disclosure lowers it, and every consequence screen includes a short personnel notice. Status never locks or unlocks a final decision, and there is no automatic clearance progression.

## How to run it from VS Code (optional)

- **Simplest way:** right-click `index.html` in the Explorer, choose **Reveal in Finder** (or **Reveal in File Explorer**), and double-click the file.
- **With Live Server (optional):** install the *Live Server* extension, right-click `index.html`, and choose **Open with Live Server**. The page reloads automatically whenever you save a file. You don't need this extension for the game to work.

## How to deploy with GitHub Pages

1. Create a GitHub repository.
2. Commit the project files (`index.html`, `style.css`, `game.js`, `README.md`) and the `assets/` folder.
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
| Employee Status labels and ranges | `STATUS_LEVELS`, `STANDING_RANGE` |
| Per-choice status changes and personnel notices | `standingDelta`, `standingCeiling`, `personnelNotice` on each choice in `CASES` |
| Ending requirements (thresholds) | `ENDING_RULES` |
| The three regulations | `REGULATIONS` |
| The six cases: requests, memos, bulletins, choices, stat effects, consequence text, stamps | `CASES` |
| Employee 026's private message after Case 03 | `COLLEAGUE_MESSAGE` |
| Footnotes that appear under the happiness score | `HAPPINESS_FOOTNOTES` |
| The four final options | `FINAL_OPTIONS` |
| The repair-stage reforms and their trade-offs | `REFORMS` (`text`, `tradeoff`) and `BASELINE_REFORM` |
| Case 05's economic assessment box | `assessment` on the Case 05 entry in `CASES` |
| Optional one-line description under a choice button | `description` on any choice |
| Debrief: inspiration note and closing question | `INSPIRATION`, `CLOSING_QUESTION` |
| The eight endings: titles, illustration path, alt text, narratives, closing lines, reflections | `ENDINGS` |
| Shared reflection question on the review screen | `UNIVERSAL_REFLECTION` |
| How the ending and its explanation are chosen | `evaluateEnding()` and `endingExplanation()` in Part 2 |
| Debrief sections, discussion questions, reading list | `DEBRIEF`, `DEBRIEF_INCENTIVES`, `DISCUSSION_QUESTIONS`, `READINGS`, `FURTHER_CONNECTIONS` |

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

Each case choice also changes Employee Status. Add these fields to a choice:

```js
  standingDelta: -2,          // change to hidden standing (clamped to -6..6)
  standingCeiling: -2,        // optional: standing can't be above this after the choice (used in Case 05)
  personnelNotice: "Your refusal has been noted in your personnel file."
```

Colors are CSS custom properties at the top of `style.css`.

### Ending illustrations

There are eight original SVG illustrations in `assets/endings/`, one per ending variant:

| Decision | Requirements met | Requirements not met |
|---|---|---|
| Remain | `model-employee.svg` | `reluctant-compliance.svg` |
| Walk Away | `the-one-who-left.svg` | `cost-of-refusal.svg` |
| Resist | `growing-movement.svg` | `voice-unheard.svg` |
| Repair | `terms-not-final.svg` | `unfinished-revolution.svg` |

Each file is self-contained (no external images or fonts), uses a 640×360 viewBox, and contains no text. To swap one, replace the file with your own image using the same name, or change the `image` and `alt` fields of that ending in `ENDINGS`. Always keep the alt text accurate.

### Ending requirements (spoilers)

> Skip this section if you'd like to discover the endings by playing.

Each of the four decisions has a strong and a limited version. You get the strong version only when you meet **every** requirement when you choose. Employee Status has no effect.

| Decision | Requirements for the strong version |
|---|---|
| Remain | Happiness ≥ 90 **and** Credits ≥ 70 |
| Walk Away | Credits ≥ 30 |
| Resist | Evidence ≥ 3 **and** Solidarity ≥ 3 |
| Repair | Evidence ≥ 5 **and** Solidarity ≥ 5 |

Thresholds are set in `ENDING_RULES`, and `evaluateEnding()` reads them. The eligibility screen, the ending and the review all use that one evaluator, so they always agree.

## Educational purpose: the three Rs

- **Refusal:** *What will you no longer participate in?* The player can deny instructions, withhold a signature, or resign. The game shows that withdrawal is a real act of conscience, but that "the terms remain" without you. (Fromm, Le Guin)
- **Resistance:** *What can people challenge together?* The game separates private disagreement from preserved evidence, individual objections, and collective action. Evidence and Solidarity only become visible once the player learns they are not alone. Resistance is never promised to win. (Grint, McBay, Ahmed)
- **Repair:** *What should exist instead?* In the repair stage the player rewrites the rulebook. Ending compulsory employment is always included. The player then picks two reforms, each with an explicit trade-off, because a fairer city may cost comforts its citizens took for granted. The ending leaves the transition unfinished. (Camus, Ober, Aristotle)

Some design rules the game follows: there is no morality meter. The happiness score measures only what the institution chooses to count. Compliant choices pay better, because financial insecurity is real. Stamp colors describe administrative status, not ethics. No final option is ever locked. Requirements only change how strong the outcome is, and Employee Status only shows what the institution rewards.

## Suggested 10-minute presentation

- **Minute 0–1:** Introduce the game without revealing the twist or the restricted case. ("You've just been hired by a very happy city.")
- **Minute 1–5:** Play through the cases with the class. Let the room vote on each decision.
- **Minute 5–6:** Pause on the end-of-shift eligibility screen. Let the room discuss which requirements they met and vote on the final decision, then show the illustrated ending *before* the shift review stats.
- **Minute 6–8:** Explain refusal, resistance, and repair using the *Beyond the Desk* screen.
- **Minute 8–10:** Discuss the ethical dilemmas and course connections, using the three discussion questions on screen and the *Ideas behind the game* panel.

Tip: to replay in front of the class, use **Restart shift** in the top-right corner. It asks for confirmation before clearing progress.
