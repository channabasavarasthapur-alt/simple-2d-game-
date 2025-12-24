const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const overlay = document.getElementById("overlay");

const lanes = [55, 155, 255];
let lane = 1;
let enemies = [];
let score = 0;
let level = 1;
let speed = 3;
let running = false;
let spawnTimer;

/* START GAME */
function startGame() {
  overlay.style.display = "none";

  enemies.forEach(e => e.remove());
  enemies = [];

  score = 0;
  level = 1;
  speed = 3;
  lane = 1;
  running = true;

  scoreEl.textContent = 0;
  levelEl.textContent = 1;
  player.style.left = lanes[lane] + "px";

  loop();
  spawnTimer = setInterval(spawnEnemy, 1400);
}

/* SPAWN ENEMY */
function spawnEnemy() {
  if (!running) return;
  const enemy = document.createElement("div");
  enemy.className = "enemy";
  enemy.style.left = lanes[Math.floor(Math.random() * 3)] + "px";
  game.appendChild(enemy);
  enemies.push(enemy);
}

/* GAME LOOP */
function loop() {
  if (!running) return;

  enemies.forEach((e, i) => {
    e.style.top = e.offsetTop + speed + "px";

    if (e.offsetTop > 620) {
      e.remove();
      enemies.splice(i, 1);
      score++;
      scoreEl.textContent = score;

      if (score % 10 === 0) {
        level++;
        speed += 0.6;
        levelEl.textContent = level;
      }
    }

    if (collision(player, e)) gameOver();
  });

  requestAnimationFrame(loop);
}

/* COLLISION */
function collision(a, b) {
  const ar = a.getBoundingClientRect();
  const br = b.getBoundingClientRect();
  return !(ar.bottom < br.top ||
           ar.top > br.bottom ||
           ar.right < br.left ||
           ar.left > br.right);
}

/* GAME OVER */
function gameOver() {
  running = false;
  clearInterval(spawnTimer);

  overlay.innerHTML = `
    <h1>Game Over</h1>
    <p>Score: ${score}</p>
    <button onclick="restartGame()">Restart</button>
  `;
  overlay.style.display = "flex";
}

/* RESTART (FIXED) */
function restartGame() {
  enemies.forEach(e => e.remove());
  enemies = [];

  overlay.innerHTML = `
    <h1>Tilt Racer</h1>
    <p>Tilt phone or use arrow keys</p>
    <button onclick="startGame()">Start</button>
    <button onclick="enableGyro()">Enable Motion</button>
  `;
}

/* KEYBOARD */
document.addEventListener("keydown", e => {
  if (!running) return;
  if (e.key === "ArrowLeft" && lane > 0) lane--;
  if (e.key === "ArrowRight" && lane < 2) lane++;
  player.style.left = lanes[lane] + "px";
});

/* GYROSCOPE */
function enableGyro() {
  if (typeof DeviceOrientationEvent?.requestPermission === "function") {
    DeviceOrientationEvent.requestPermission().then(p => {
      if (p === "granted") gyro();
    });
  } else gyro();
}

function gyro() {
  window.addEventListener("deviceorientation", e => {
    if (!running) return;
    if (e.gamma > 15 && lane < 2) lane++;
    if (e.gamma < -15 && lane > 0) lane--;
    player.style.left = lanes[lane] + "px";
  });
}
