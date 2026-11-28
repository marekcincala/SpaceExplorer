
const gameArea = document.getElementById("game-area");

if (gameArea) {

    const ship = document.getElementById("ship");
    const scoreText = document.getElementById("score");
    const livesText = document.getElementById("lives");
    const levelText = document.getElementById("level");
    const message = document.getElementById("message");
    const startButton = document.getElementById("start-button");

    let score = 0;
    let lives = 3;
    let level = 1;
    let playing = false;

    const survivalText = document.getElementById("survival");
    const recordText = document.getElementById("record");

    let survivalTime = 0;
    let bestTime = Number(localStorage.getItem("bestTime")) || 0;

    recordText.textContent = bestTime;

    let asteroids = [];
    let bullets = [];

    let shipX = 0;
    let leftPressed = false;
    let rightPressed = false;

    let lastTime = 0;
    let spawnTimer = 0;
    let lastShot = -Infinity;

    // Pohyb lodi

    function moveShip(x) {

        let maxX = gameArea.clientWidth - ship.offsetWidth;

        shipX = Math.max(0, Math.min(x, maxX));

        ship.style.left = shipX + "px";
    }

    // Ovladani mysi

    gameArea.addEventListener("pointermove", function (event) {

        if (playing) {

            let rect = gameArea.getBoundingClientRect();

            moveShip(
                event.clientX - rect.left - ship.offsetWidth / 2
            );
        }
    });

    // Strelba mysi

    gameArea.addEventListener("pointerdown", function (event) {

        if (playing && event.button === 0) {

            let rect = gameArea.getBoundingClientRect();

            moveShip(
                event.clientX - rect.left - ship.offsetWidth / 2
            );

            shoot();
        }
    });

    // Ovladani klavesnici

    document.addEventListener("keydown", function (event) {

        if (!playing) return;

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            leftPressed = true;
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            rightPressed = true;
        }

        if (event.code === "Space") {
            event.preventDefault();
            shoot();
        }
    });

    document.addEventListener("keyup", function (event) {

        if (event.key === "ArrowLeft") {
            leftPressed = false;
        }

        if (event.key === "ArrowRight") {
            rightPressed = false;
        }
    });

    window.addEventListener("blur", function () {
        leftPressed = false;
        rightPressed = false;
    });

    // Vystreleni laseru

    function shoot() {

        if (!playing) return;

        let now = performance.now();

        // Maximalne jeden vystrel za 150 ms

        if (now - lastShot < 150) return;

        lastShot = now;

        let element = document.createElement("div");

        element.className = "bullet";

        let bullet = {
            element: element,
            x: shipX + ship.offsetWidth / 2 - 2.5,
            y: ship.offsetTop - 18
        };

        element.style.left = bullet.x + "px";
        element.style.top = bullet.y + "px";

        gameArea.appendChild(element);

        bullets.push(bullet);
    }

    // Vytvoreni asteroidu

    function createAsteroid() {

        let element = document.createElement("div");

        element.className = "asteroid";

        let size = 44;

        let asteroid = {
            element: element,
            x: Math.random() * (gameArea.clientWidth - size),
            y: -size,
            size: size
        };

        element.style.left = asteroid.x + "px";
        element.style.top = asteroid.y + "px";

        gameArea.appendChild(element);

        asteroids.push(asteroid);
    }

    // Odstraneni objektu

    function removeAsteroid(index) {
        asteroids[index].element.remove();
        asteroids.splice(index, 1);
    }

    function removeBullet(index) {
        bullets[index].element.remove();
        bullets.splice(index, 1);
    }

    // Aktualizace skore

    function updateInfo() {


        scoreText.textContent = score;
        levelText.textContent = level;
        livesText.textContent = "♥ ".repeat(lives);
    }

    // Hlavni herni smycka

    function gameLoop(currentTime) {

        if (!playing) return;

        let deltaTime = Math.min(
            (currentTime - lastTime) / 1000,
            0.05
        );

        lastTime = currentTime;

        // Pohyb lodi

        if (leftPressed) {
            moveShip(shipX - 500 * deltaTime);
        }

        if (rightPressed) {
            moveShip(shipX + 500 * deltaTime);
        }

        // Obtiznost hry

        // Doba preziti

      survivalTime += deltaTime;

       survivalText.textContent = Math.floor(survivalTime);

     // Nova uroven kazdych 15 sekund

     level = Math.floor(survivalTime / 15) + 1;

     levelText.textContent = level;

     // Zvysovani obtiznosti

      let speed = Math.min(650, 130 + (level - 1) * 35);

     let spawnDelay = Math.max(
     0.18,
     1.2 - (level - 1) * 0.15
        );

        spawnTimer += deltaTime;

        if (spawnTimer >= spawnDelay) {
            createAsteroid();
            spawnTimer = 0;
        }

        // Pohyb laserovych strel

        for (let i = bullets.length - 1; i >= 0; i--) {

            let bullet = bullets[i];

            bullet.y -= 600 * deltaTime;

            bullet.element.style.top = bullet.y + "px";

            if (bullet.y < -18) {
                removeBullet(i);
            }
        }

        // Pohyb asteroidu

        for (let i = asteroids.length - 1; i >= 0; i--) {

            let asteroid = asteroids[i];

            asteroid.y += speed * deltaTime;

            asteroid.element.style.top = asteroid.y + "px";

            let destroyed = false;

            // Kolize laseru s asteroidem

            for (let j = bullets.length - 1; j >= 0; j--) {

                let bullet = bullets[j];

                let hit =
                    bullet.x < asteroid.x + asteroid.size &&
                    bullet.x + 5 > asteroid.x &&
                    bullet.y < asteroid.y + asteroid.size &&
                    bullet.y + 18 > asteroid.y;

                if (hit) {

                    removeBullet(j);
                    removeAsteroid(i);

                    score++;
                    updateInfo();

                    destroyed = true;

                    break;
                }
            }

            if (destroyed) continue;

            // Zachyceni asteroidu lodi

            let collision =
                asteroid.x < shipX + ship.offsetWidth &&
                asteroid.x + asteroid.size > shipX &&
                asteroid.y + asteroid.size > ship.offsetTop &&
                asteroid.y < ship.offsetTop + ship.offsetHeight;

            if (collision) {

                removeAsteroid(i);

                score++;
                updateInfo();

            } else if (
                asteroid.y + asteroid.size >= gameArea.clientHeight
            ) {

                removeAsteroid(i);

                lives--;
                updateInfo();

                if (lives <= 0) {
                    endGame();
                    return;
                }
            }
        }

        requestAnimationFrame(gameLoop);
    }

    // Zahajeni hry

    function startGame() {

        asteroids.forEach(a => a.element.remove());
        bullets.forEach(b => b.element.remove());

        asteroids = [];
        bullets = [];

        score = 0;
        lives = 3;
        level = 1;

        survivalTime = 0;
survivalText.textContent = 0;
        spawnTimer = 0;
        lastShot = -Infinity;

        leftPressed = false;
        rightPressed = false;

        playing = true;

        moveShip(
            gameArea.clientWidth / 2 - ship.offsetWidth / 2
        );

        updateInfo();

        startButton.disabled = true;

        message.textContent = "Znic padajici asteroidy!";

        createAsteroid();

        lastTime = performance.now();

        requestAnimationFrame(gameLoop);
    }

    // Konec hry

   function endGame() {

    playing = false;

    let finalTime = Math.floor(survivalTime);

    let newRecord = false;

    if (finalTime > bestTime) {

        bestTime = finalTime;

        localStorage.setItem("bestTime", bestTime);

        recordText.textContent = bestTime;

        newRecord = true;
    }

    message.textContent =
        "Konec hry! Skóre: " + score +
        " | Přežil jsi: " + finalTime + " sekund.";

    if (newRecord) {
        message.textContent += " NOVÝ REKORD!";
    }

    startButton.disabled = false;
    startButton.textContent = "Hrát znovu";
}


    startButton.addEventListener("click", startGame);
}