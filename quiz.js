// Spravne odpovedi (cislujeme od nuly)
const correctAnswers = [1, 0, 2, 1, 0];
const quiz = document.getElementById("quiz-form");
const result = document.getElementById("quiz-result");

quiz.addEventListener("submit", function (event) {
    event.preventDefault();
    let score = 0;
    for (let i = 0; i < correctAnswers.length; i++) {
        let answer = quiz.elements["q" + (i + 1)].value;
        if (Number(answer) === correctAnswers[i]) {
            score++;
        }
    }
    result.textContent = "Tvoje skóre: " + score + " / " + correctAnswers.length;
});

quiz.addEventListener("reset", function () {
    result.textContent = "";
});
