const image = document.querySelector("#bouncer");
const colors = ["#ff0000", "#ff7f00", "#ffff00", "#00ff00", "#0000ff", "#4b0082", "#8b00ff"];
let colorIndex = 0;
const edgeSounds = {
  bouncer: {
    audio: new Audio("assets/pig-realsound.mp3"),
    lastPlayedAt: -Infinity,
    label: "non-cloning piglet edge sound",
  },
  sprite: {
    audio: new Audio("assets/pig-squealing.mp3"),
    lastPlayedAt: -Infinity,
    label: "cloneable pig edge sound",
  },
};
let edgeSoundsEnabled = false;

for (const sound of Object.values(edgeSounds)) {
  sound.audio.volume = 1;
  sound.audio.preload = "auto";
}

function playEdgeSound(sound) {
  const now = performance.now();
  if (!edgeSoundsEnabled || now - sound.lastPlayedAt < 10) return;

  sound.lastPlayedAt = now;
  sound.audio.pause();
  sound.audio.currentTime = 0;
  sound.audio.play().catch((error) => {
    console.error(`Could not play ${sound.label}:`, error);
  });
}

function enableEdgeSounds() {
  edgeSoundsEnabled = true;
}

document.addEventListener("pointerdown", enableEdgeSounds, { once: true });
document.addEventListener("keydown", enableEdgeSounds, { once: true });

function cycleBackground() {
  let nextIndex = Math.floor(Math.random() * (colors.length - 1));
  if (nextIndex >= colorIndex) nextIndex += 1;
  colorIndex = nextIndex;
  document.body.style.backgroundColor = colors[colorIndex];
}

setInterval(cycleBackground, 20);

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

    let bounced = false;
    if (x < extentX || x > maxX) {
      x = Math.min(Math.max(x, extentX), maxX);
      velocityX *= -1;
      bounced = true;
    }
    if (y < extentY || y > maxY) {
      y = Math.min(Math.max(y, extentY), maxY);
      velocityY *= -1;
      bounced = true;
    }
    if (bounced) playEdgeSound(edgeSounds.bouncer);

    image.style.left = `${x}px`;
    image.style.top = `${y}px`;
    image.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

const playfield = document.querySelector("main");
const spriteSource = document.querySelector("#sprinter");
const sprites = [];
const maxSprites = 24;
let previousSpriteFrame;

function addSprite(element, x, y) {
  const direction = Math.random() * Math.PI * 2;
  const speed = 520 + Math.random() * 300;
  const sprite = {
    element,
    x,
    y,
    velocityX: Math.cos(direction) * speed,
    velocityY: Math.sin(direction) * speed,
  };

  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
  element.addEventListener("click", () => spawnClone(sprite));
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      spawnClone(sprite);
    }
  });
  sprites.push(sprite);
}

function spawnClone(source) {
  const x = source.x;
  const y = source.y;

  if (sprites.length >= maxSprites) {
    const oldestClone = sprites.splice(1, 1)[0];
    oldestClone.element.remove();
  }

  const clone = source.element.cloneNode(true);
  clone.removeAttribute("id");
  playfield.appendChild(clone);
  addSprite(clone, x, y);
}

function animateSprites(time) {
  const elapsed = previousSpriteFrame === undefined
    ? 0
    : Math.min((time - previousSpriteFrame) / 1000, 0.05);
  previousSpriteFrame = time;

  for (const sprite of sprites) {
    const halfWidth = sprite.element.offsetWidth * 1.08 / 2;
    const halfHeight = sprite.element.offsetHeight * 1.08 / 2;
    const maxX = Math.max(halfWidth, playfield.clientWidth - halfWidth);
    const maxY = Math.max(halfHeight, playfield.clientHeight - halfHeight);

    sprite.x += sprite.velocityX * elapsed;
    sprite.y += sprite.velocityY * elapsed;

    let bounced = false;
    if (sprite.x < halfWidth) {
      sprite.x = halfWidth;
      sprite.velocityX = Math.abs(sprite.velocityX);
      bounced = true;
    } else if (sprite.x > maxX) {
      sprite.x = maxX;
      sprite.velocityX = -Math.abs(sprite.velocityX);
      bounced = true;
    }

    if (sprite.y < halfHeight) {
      sprite.y = halfHeight;
      sprite.velocityY = Math.abs(sprite.velocityY);
      bounced = true;
    } else if (sprite.y > maxY) {
      sprite.y = maxY;
      sprite.velocityY = -Math.abs(sprite.velocityY);
      bounced = true;
    }

    if (bounced) playEdgeSound(edgeSounds.sprite);
    sprite.element.style.left = `${sprite.x}px`;
    sprite.element.style.top = `${sprite.y}px`;
  }

  requestAnimationFrame(animateSprites);
}

if (image.complete && image.naturalWidth > 0) {
  startBouncing();
} else {
  image.addEventListener("load", startBouncing, { once: true });
}

function startSprites() {
  addSprite(
    spriteSource,
    playfield.clientWidth * 0.75,
    playfield.clientHeight * 0.25,
  );
  requestAnimationFrame(animateSprites);
}

if (spriteSource.complete && spriteSource.naturalWidth > 0) {
  startSprites();
} else {
  spriteSource.addEventListener("load", startSprites, { once: true });
}

const pigAudio = document.querySelector("#pig-audio");
const pigToggle = document.querySelector("#pig-toggle");
const welcomePanel = document.querySelector(".welcome");
const activePigTracks = new Set();
const pigStartTimers = [];
let pigBurstStarted = false;

async function playPigTrack(track) {
  // Ten tracks at this level cap the combined mix at the previous single-track volume.
  track.volume = 1;
  activePigTracks.add(track);
  track.addEventListener("ended", () => activePigTracks.delete(track), { once: true });
  track.addEventListener("error", () => {
    activePigTracks.delete(track);
    console.error("Pig audio track failed to load:", track.error);
  }, { once: true });
  try {
    await track.play();
    return true;
  } catch (error) {
    activePigTracks.delete(track);
    console.error("Could not play pig sounds:", error);
    return false;
  }
}

pigToggle.addEventListener("click", async () => {
  if (pigBurstStarted) return;
  pigBurstStarted = true;

  if (!(await playPigTrack(pigAudio))) {
    pigBurstStarted = false;
    pigToggle.textContent = "Couldn't play pig sounds";
    return;
  }

  pigToggle.setAttribute("aria-pressed", "true");
  welcomePanel.hidden = true;

  let delay = 0;
  for (let index = 1; index < 10; index += 1) {
    delay += 300 + Math.floor(Math.random() * 501);
    const timer = setTimeout(() => {
      const timerIndex = pigStartTimers.indexOf(timer);
      if (timerIndex !== -1) pigStartTimers.splice(timerIndex, 1);
      const track = pigAudio.cloneNode();
      track.removeAttribute("id");
      playPigTrack(track);
    }, delay);
    pigStartTimers.push(timer);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !pigBurstStarted) return;

  for (const timer of pigStartTimers) clearTimeout(timer);
  pigStartTimers.length = 0;
  for (const track of activePigTracks) {
    track.pause();
    track.currentTime = 0;
  }
  activePigTracks.clear();
  pigBurstStarted = false;
});