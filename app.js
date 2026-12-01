const image = document.querySelector("#bouncer");
const colors = ["#87c9e8", "#d5a5e5", "#efa979", "#82d2ad", "#ee9eaa"];
let colorIndex = 0;

function cycleBackground() {
  let nextIndex = Math.floor(Math.random() * (colors.length - 1));
  if (nextIndex >= colorIndex) nextIndex += 1;
  colorIndex = nextIndex;
  document.body.style.backgroundColor = colors[colorIndex];
}

setInterval(cycleBackground, 2600);

function startBouncing() {
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let angle = 0;
  let velocityX = 175;
  let velocityY = 135;
  let previousTime;

  function animate(time) {
    const elapsed = previousTime === undefined ? 0 : Math.min((time - previousTime) / 1000, 0.05);
    previousTime = time;

    angle += elapsed * 180;
    const radians = (angle * Math.PI) / 180;
    const halfWidth = image.offsetWidth / 2;
    const halfHeight = image.offsetHeight / 2;
    const extentX = Math.abs(Math.cos(radians)) * halfWidth + Math.abs(Math.sin(radians)) * halfHeight;
    const extentY = Math.abs(Math.sin(radians)) * halfWidth + Math.abs(Math.cos(radians)) * halfHeight;
    const maxX = Math.max(extentX, window.innerWidth - extentX);
    const maxY = Math.max(extentY, window.innerHeight - extentY);

    x += velocityX * elapsed;
    y += velocityY * elapsed;

    if (x < extentX || x > maxX) {
      x = Math.min(Math.max(x, extentX), maxX);
      velocityX *= -1;
    }
    if (y < extentY || y > maxY) {
      y = Math.min(Math.max(y, extentY), maxY);
      velocityY *= -1;
    }

    image.style.left = `${x}px`;
    image.style.top = `${y}px`;
    image.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

if (image.complete) {
  startBouncing();
} else {
  image.addEventListener("load", startBouncing, { once: true });
}