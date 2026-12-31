
/* ==========================================
   NEW YEAR 2027 - ADVANCED FIREWORKS
   Version 4.0 - FIREWORKS SOUND EDITION
========================================== */

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let width, height;
let rockets = [];
let particles = [];
let lastLaunch = 0;

const MAX_PARTICLES = 1100;

const colors = [
    "#FFD700",
    "#FF4D6D",
    "#00E5FF",
    "#FFFFFF",
    "#B388FF",
    "#FF9F43",
    "#55F5A9",
    "#FF69B4",
    "#F5A623"
];

function randomColor() {
    return colors[Math.floor(Math.random() * colors.length)];
}

/* ==========================================
   CANVAS RESOLUTION
========================================== */

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

/* ==========================================
   FIREWORK SOUND SYSTEM
========================================== */

let audioContext = null;
let soundEnabled = false;

const musicButton = document.getElementById("musicButton");

async function initializeAudio() {
    if (!audioContext) {
        const AudioClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioClass) {
            musicButton.textContent = "Audio unavailable";
            return false;
        }

        audioContext = new AudioClass();
    }

    try {
        await audioContext.resume();
        return true;
    } catch (error) {
        console.log("Audio could not start:", error);
        return false;
    }
}

// Rocket launch whistle
function playRocketSound() {
    if (!soundEnabled || !audioContext) return;

    const now = audioContext.currentTime;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(180, now);
    oscillator.frequency.exponentialRampToValueAtTime(
        950,
        now + 0.65
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
        0.055,
        now + 0.12
    );
    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.7
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.75);
}

// Fireworks explosion sound
function playExplosionSound() {
    if (!soundEnabled || !audioContext) return;

    const now = audioContext.currentTime;

    // Deep explosion boom
    const boom = audioContext.createOscillator();
    const boomGain = audioContext.createGain();

    boom.type = "sine";

    boom.frequency.setValueAtTime(110, now);
    boom.frequency.exponentialRampToValueAtTime(
        38,
        now + 0.35
    );

    boomGain.gain.setValueAtTime(0.16, now);
    boomGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.4
    );

    boom.connect(boomGain);
    boomGain.connect(audioContext.destination);

    boom.start(now);
    boom.stop(now + 0.45);

    // Crackling explosion noise
    const bufferSize = audioContext.sampleRate * 0.8;

    const buffer = audioContext.createBuffer(
        1,
        bufferSize,
        audioContext.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) *
            Math.pow(1 - i / bufferSize, 2);
    }

    const noise = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const noiseGain = audioContext.createGain();

    noise.buffer = buffer;

    filter.type = "lowpass";
    filter.frequency.value = 2400;

    noiseGain.gain.setValueAtTime(0.13, now);
    noiseGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.8
    );

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioContext.destination);

    noise.start(now);
    noise.stop(now + 0.8);
}

// Sound ON
async function startMusic() {
    if (soundEnabled) return;

    const ready = await initializeAudio();

    if (!ready) return;

    soundEnabled = true;
    musicButton.textContent = "🎆 Sound ON";
}

// Sound OFF
function stopMusic() {
    soundEnabled = false;
    musicButton.textContent = "🔇 Sound OFF";
}

// Sound button
musicButton.addEventListener("click", () => {
    if (soundEnabled) {
        stopMusic();
    } else {
        startMusic();
    }
});

/* ==========================================
   FIREWORK PARTICLES
========================================== */

class Particle {
    constructor(x, y, color, angle, speed, type = "normal") {
        this.x = x;
        this.y = y;

        this.color = color;
        this.type = type;

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.alpha = 1;

        this.size = Math.random() * 2 + 0.8;

        this.gravity = type === "willow" ? 0.065 : 0.045;

        this.friction = type === "willow" ? 0.985 : 0.975;

        this.decay = type === "willow"
            ? 0.004 + Math.random() * 0.004
            : 0.008 + Math.random() * 0.008;

        this.trail = [];
        this.trailLength = type === "willow" ? 7 : 3;
    }

    update() {
        this.trail.push({
            x: this.x,
            y: this.y
        });

        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }

        this.x += this.vx;
        this.y += this.vy;

        this.vx *= this.friction;
        this.vy *= this.friction;

        this.vy += this.gravity;

        this.alpha -= this.decay;

        return this.alpha > 0;
    }

    draw() {
        if (this.alpha <= 0) return;

        ctx.save();

        ctx.globalAlpha = Math.max(0, this.alpha);

        // Sparkling trail
        if (this.trail.length > 1) {
            ctx.beginPath();

            this.trail.forEach((point, index) => {
                if (index === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }
            });

            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }

        // Glowing particle
        ctx.fillStyle = this.color;

        ctx.shadowBlur = this.type === "willow" ? 16 : 10;
        ctx.shadowColor = this.color;

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    }
}

/* ==========================================
   FIREWORK ROCKET
========================================== */

class Rocket {
    constructor(targetX, targetY) {
        this.x = Math.random() * width;
        this.y = height + 10;

        this.targetX = targetX;
        this.targetY = targetY;

        const dx = targetX - this.x;
        const dy = targetY - this.y;

        const distance = Math.max(1, Math.hypot(dx, dy));

        const speed = 8 + Math.random() * 3;

        this.vx = (dx / distance) * speed;
        this.vy = (dy / distance) * speed;

        this.color = randomColor();

        this.trail = [];

        this.exploded = false;
    }

    update() {
        this.trail.push({
            x: this.x,
            y: this.y
        });

        if (this.trail.length > 10) {
            this.trail.shift();
        }

        this.x += this.vx;
        this.y += this.vy;

        this.vy += 0.035;

        const reachedTarget =
            Math.hypot(
                this.targetX - this.x,
                this.targetY - this.y
            ) < 9;

        return reachedTarget || this.vy >= 0;
    }

    draw() {
        ctx.save();

        // Rocket trail
        ctx.beginPath();

        this.trail.forEach((point, index) => {
            if (index === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        });

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2.2;

        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;

        ctx.stroke();

        // Rocket head
        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            3,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    }
}

/* ==========================================
   FIREWORK EXPLOSION
========================================== */

function explode(x, y, color, style) {

    // Explosion sound
    playExplosionSound();

    const explosionStyle = style || (
        Math.random() > 0.5 ? "willow" :
        Math.random() > 0.5 ? "ring" : "peony"
    );

    const count = explosionStyle === "willow"
        ? 125
        : 95;

    const rotation = Math.random() * Math.PI;

    for (let i = 0; i < count; i++) {

        const angle = explosionStyle === "ring"
            ? rotation + (Math.PI * 2 * i) / count
            : Math.random() * Math.PI * 2;

        let speed;

        if (explosionStyle === "willow") {
            speed = 2 + Math.random() * 3.5;
        } else if (explosionStyle === "ring") {
            speed = 3.5 + Math.random() * 0.8;
        } else {
            speed = 2 + Math.random() * 5;
        }

        if (particles.length < MAX_PARTICLES) {
            particles.push(
                new Particle(
                    x,
                    y,
                    color,
                    angle,
                    speed,
                    explosionStyle
                )
            );
        }
    }

    // Secondary white glitter
    for (let i = 0; i < 20; i++) {

        if (particles.length >= MAX_PARTICLES) break;

        particles.push(
            new Particle(
                x,
                y,
                "#FFFFFF",
                Math.random() * Math.PI * 2,
                Math.random() * 3 + 1,
                "spark"
            )
        );
    }
}

/* ==========================================
   LAUNCH FIREWORK
========================================== */

function launchFirework(x, y) {

    if (rockets.length >= 12) return;

    // Rocket launch sound
    playRocketSound();

    rockets.push(
        new Rocket(
            Math.max(20, Math.min(width - 20, x)),
            Math.max(40, Math.min(height * 0.8, y))
        )
    );
}

/* ==========================================
   MULTIPLE FIREWORKS CELEBRATION
========================================== */

function celebrationBurst() {

    for (let i = 0; i < 15; i++) {

        setTimeout(() => {

            launchFirework(
                Math.random() * width,
                Math.random() * height * 0.55 + 40
            );

        }, i * 160);
    }

    // Extra simultaneous sky bursts
    setTimeout(() => {

        explode(
            width * 0.25,
            height * 0.25,
            "#FFD700",
            "willow"
        );

        explode(
            width * 0.75,
            height * 0.30,
            "#00E5FF",
            "peony"
        );

    }, 1200);
}

/* ==========================================
   MAIN FIREWORK ANIMATION
========================================== */

function animate(timestamp) {

    requestAnimationFrame(animate);

    // Create fading trails
    ctx.globalCompositeOperation = "destination-out";

    ctx.fillStyle = "rgba(0,0,0,0.20)";

    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = "lighter";

    // Automatic random fireworks
    if (
        !document.hidden &&
        timestamp - lastLaunch > 650 + Math.random() * 700
    ) {

        launchFirework(
            Math.random() * width,
            Math.random() * height * 0.5 + 40
        );

        lastLaunch = timestamp;
    }

    // Rocket updates
    rockets = rockets.filter(rocket => {

        const exploded = rocket.update();

        rocket.draw();

        if (exploded) {

            explode(
                rocket.x,
                rocket.y,
                rocket.color
            );

            return false;
        }

        return true;
    });

    // Particle updates
    particles = particles.filter(particle => {

        const alive = particle.update();

        if (alive) {
            particle.draw();
        }

        return alive;
    });

    ctx.globalCompositeOperation = "source-over";
}

requestAnimationFrame(animate);

/* ==========================================
   BACKGROUND CLICK / TOUCH FIREWORKS
========================================== */

// Canvas has pointer-events:none to keep buttons clickable.
// Listen on the document instead.

document.addEventListener("pointerdown", event => {

    const target = event.target;

    const clickedBackground =
        target === document.body ||
        target === document.documentElement ||
        target.classList?.contains("stars");

    if (clickedBackground) {

        launchFirework(
            event.clientX,
            event.clientY
        );
    }
});

/* ==========================================
   COUNTDOWN
========================================== */

const targetDate = new Date(
    2027, 0, 1, 0, 0, 0
).getTime();

function updateCountdown() {

    const now = Date.now();

    const difference = targetDate - now;

    const countdownTitle =
        document.getElementById("countdownTitle");

    const countdown =
        document.getElementById("countdown");

    if (difference <= 0) {

        countdownTitle.textContent =
            "✨ WELCOME TO 2027 ✨";

        countdown.innerHTML =
            "<h3>THE CELEBRATION IS HERE!</h3>";

        return;
    }

    const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        difference / (1000 * 60 * 60) % 24
    );

    const minutes = Math.floor(
        difference / (1000 * 60) % 60
    );

    const seconds = Math.floor(
        difference / 1000 % 60
    );

    document.getElementById("days").textContent =
        String(days).padStart(2, "0");

    document.getElementById("hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
        String(seconds).padStart(2, "0");
}

updateCountdown();

setInterval(updateCountdown, 1000);

/* ==========================================
   REVEAL PERSONAL WISH
========================================== */

const wishButton =
    document.getElementById("wishButton");

const surprise =
    document.getElementById("surprise");

const replayButton =
    document.getElementById("replayButton");

function celebration() {
    celebrationBurst();
}

wishButton.addEventListener("click", async () => {

    surprise.classList.remove("hidden");

    wishButton.classList.add("hidden");

    replayButton.classList.remove("hidden");

    celebration();

    surprise.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    // Automatically enable fireworks sounds
    if (!soundEnabled) {
        await startMusic();
    }
});

replayButton.addEventListener("click", () => {

    celebration();

    surprise.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

/* ==========================================
   END OF NEW YEAR 2027 SCRIPT
========================================== */
