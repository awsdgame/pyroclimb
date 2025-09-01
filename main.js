const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const player = { x: 200, y: 550, width: 30, height: 30, dy: 0, jumpPower: -8 };
const gravity = 0.3;
const platformWidth = 80;
const platformHeight = 10;

let platforms = [];
let flameHeight = canvas.height;
let gameOver = false;

// Keyboard controls
const keys = {};
document.addEventListener('keydown', e => keys[e.code] = true);
document.addEventListener('keyup', e => keys[e.code] = false);

// Reset button
document.getElementById('resetBtn').addEventListener('click', resetGame);

// Initialize platforms
function createInitialPlatforms() {
  platforms = [];
  let y = canvas.height;
  for (let i = 0; i < 10; i++) {
    const x = Math.random() * (canvas.width - platformWidth);
    platforms.push({ x, y, width: platformWidth, height: platformHeight });
    y -= 60;
  }
}

// Dynamically generate platforms
function generatePlatforms() {
  // Remove platforms below canvas
  platforms = platforms.filter(p => p.y < canvas.height + 50);

  // Add new platforms above the topmost
  while (platforms.length < 10) {
    const lastY = Math.min(...platforms.map(p => p.y));
    const x = Math.random() * (canvas.width - platformWidth);
    const y = lastY - 60;
    platforms.push({ x, y, width: platformWidth, height: platformHeight });
  }
}

// Collision detection
function checkCollision(rect1, rect2) {
  return rect1.x < rect2.x + rect2.width &&
         rect1.x + rect1.width > rect2.x &&
         rect1.y < rect2.y + rect2.height &&
         rect1.y + rect1.height > rect2.y;
}

// Reset game
function resetGame() {
  player.x = 200;
  player.y = 550;
  player.dy = 0;
  flameHeight = canvas.height;
  gameOver = false;
  createInitialPlatforms();
}

// Game loop
function update() {
  if (gameOver) return;

  // Horizontal movement
  if (keys['ArrowLeft']) player.x -= 4;
  if (keys['ArrowRight']) player.x += 4;

  // Gravity
  player.dy += gravity;
  player.y += player.dy;

  // Platform collisions
  platforms.forEach(platform => {
    if (player.dy > 0 && checkCollision(player, platform)) {
      player.y = platform.y - player.height;
      player.dy = 0;
    }
  });

  // Jump
  if (keys['Space'] && player.dy === 0) {
    player.dy = player.jumpPower;
  }

  // Scroll platforms & flame when climbing
  if (player.y < canvas.height / 2) {
    const delta = (canvas.height / 2) - player.y;
    player.y = canvas.height / 2;
    platforms.forEach(platform => platform.y += delta);
    flameHeight += delta;
    generatePlatforms();
  }

  // Flame rises slowly
  setTimeout(() => {
    flameHeight -= 0.3;
  }, 5000); // Slight delay for smoother effect
  

  // Check flame collision
  if (player.y + player.height > flameHeight) {
    gameOver = true;
    alert('Game Over! The flames got you!');
  }

  draw();
  requestAnimationFrame(update);
}

// Draw everything
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw platforms
  ctx.fillStyle = 'brown';
  platforms.forEach(platform => ctx.fillRect(platform.x, platform.y, platform.width, platform.height));

  // Draw player
  ctx.fillStyle = 'blue';
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Draw flames
  const flameGradient = ctx.createLinearGradient(0, flameHeight, 0, canvas.height);
  flameGradient.addColorStop(0, 'orange');
  flameGradient.addColorStop(1, 'red');
  ctx.fillStyle = flameGradient;
  ctx.fillRect(0, flameHeight, canvas.width, canvas.height - flameHeight);
}

// Initialize game
resetGame();
update();
