
// Get saved score

let score = JSON.parse(localStorage.getItem('score')) || {
    Wins: 0,
    Losses: 0,
    Ties: 0
};


// Display initial score

function updateScore() {

    document.querySelector('.js-score').innerHTML =
        `Wins: ${score.Wins}, Losses: ${score.Losses}, Ties: ${score.Ties}`;

}

updateScore();


// Main game function

function playGame(playerMove) {

    const randomNumber = Math.random();

    let computerMove = '';

    if (randomNumber >= 0 && randomNumber < 1/3) {
        computerMove = 'rock';
    } else if (randomNumber >= 1/3 && randomNumber < 2/3) {
        computerMove = 'paper';
    } else {
        computerMove = 'scissors';
    }


    let result = '';

    if (
        (playerMove === 'rock' && computerMove === 'rock') ||
        (playerMove === 'paper' && computerMove === 'paper') ||
        (playerMove === 'scissors' && computerMove === 'scissors')
    ) {

        result = 'Tie';

    } else if (
        (playerMove === 'rock' && computerMove === 'scissors') ||
        (playerMove === 'paper' && computerMove === 'rock') ||
        (playerMove === 'scissors' && computerMove === 'paper')
    ) {

        result = 'You win';

    } else {

        result = 'You lose';

    }


    // Update score

    if (result === 'You win') {
        score.Wins++;
    } else if (result === 'You lose') {
        score.Losses++;
    } else {
        score.Ties++;
    }


    // Save score

    localStorage.setItem('score', JSON.stringify(score));


    // Update webpage

    updateScore();

    updateResult(playerMove, computerMove, result);

}

// Display game result
function updateResult(playerMove, computerMove, result) {
    let resultIcon = '';

    if (result === 'You win') {
        resultIcon = '🏆';
    } else if (result === 'You lose') {
        resultIcon = '😢';
    } else {
        resultIcon = '🤝';
    }

    document.querySelector('.js-result').innerHTML =
        `${resultIcon} You picked ${playerMove}. Computer picked ${computerMove}. ${result}.`;
}


// Reset score

function resetScore() {

    score = {
        Wins: 0,
        Losses: 0,
        Ties: 0
    };

    localStorage.setItem('score', JSON.stringify(score));

    updateScore();

    document.querySelector('.js-result').innerHTML =
        'Score has been reset!';

}
