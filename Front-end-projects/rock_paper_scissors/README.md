# Rock Paper Scissors Web App ✊✋✌️

An interactive browser game where the player competes against the computer. The scoreboard updates after every round and is saved between sessions.

**Built with:** HTML5, CSS3, JavaScript (ES6)

<!-- Add a screenshot: ![Game screen](screenshots/game.png) -->
<!-- Add your live link: [Play it here](https://your-link-here) -->

---

## What it does

- The player picks rock, paper or scissors.
- The game works out the result of the round: **win, loss or draw**.
- The scoreboard updates immediately after every round, with no page reload.
- Scores are saved in the browser, so they are still there when the player comes back.
- A **reset** button clears the scores and starts again.

---

## How each technology is used

| Technology | Role in the project |
|---|---|
| **HTML** | Structures the game: choice buttons, result message and scoreboard. |
| **CSS** | Styles the game interface and layout. |
| **JavaScript** | Runs the game logic, updates the page and saves the scores. |

---

## How it works

1. **Event handling:** each choice button has an event listener. Clicking it starts a round.
2. **Game logic:** JavaScript compares the player's choice with the computer's choice, using conditional statements to decide whether the round is a win, loss or draw.
3. **DOM manipulation:** the result message and the scoreboard are updated on the page straight after each round.
4. **Local Storage:** the scores are saved with the browser's `localStorage`, and loaded again when the page opens.
5. **Reset:** the reset function sets the scores back to zero and updates both the page and the saved data.

---

## Running it locally

1. Download or clone the repository.
2. Open `index.html` in your browser. No installation is needed.

---

## What I learned

- Writing game logic with conditional statements.
- Using DOM manipulation and event handling to update a page in real time.
- Saving and loading data with Local Storage.
- Keeping the displayed score and the stored score in sync.

## Possible improvements

- Add a best-of-five mode.
- Add sound effects or animations for each round.
- Show a history of previous rounds.
