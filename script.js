
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let width, height;
let rockets = [];
let particles = [];
let lastLaunch = 0;

const colors = [
    "#FFD700", "#FF4D6D", "#00E5FF",
    "#FFFFFF", "#B388FF", "#FF9F43",
    "#55F5A9"
];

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

// FIREWORK PARTICLES

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 1.5;

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.alpha = 1;
        this.size = Math.random() * 2.5 + 1;
        this.gravity = 0.045;
        this.decay = 0.008 + Math.random() * 0.009;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        this.vy += this.gravity;

        this.vx *= 0.985;
        this.vy *= 0.985;

        this.alpha -= this.decay;
    }

    draw() {
        ctx.save();

        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;

        ctx.shadowBlur = 15;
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

// FIREWORK ROCKETS

class Rocket {
    constructor(targetX, targetY) {
        this.x = Math.random() * width;
        this.y = height + 10;

        this.targetX = targetX;
        this.targetY = targetY;

        this.vx = (targetX - this.x) * 0.018;
        this.vy = - (Math.random() * 3 + 7);

        this.color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        this.trail = [];
    }

    update() {
        this.trail.push({ x: this.x, y: this.y });

        if (this.trail.length > 7) {
            this.trail.shift();
        }

        this.x += this.vx;
        this.y += this.vy;

        this.vy += 0.035;

        return this.y <= this.targetY || this.vy >= 0;
    }

    draw() {
        ctx.save();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;

        ctx.beginPath();

        this.trail.forEach((point, index) => {
            if (index === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        });

        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

function launchFirework(x, y) {
    rockets.push(new Rocket(x, y));
}

function explode(x, y, color) {
    const selectedColor = color ||
        colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < 100; i++) {
        particles.push(
            new Particle(x, y, selectedColor)
        );
    }
}

// MAIN ANIMATION

function animate(timestamp) {
    ctx.clearRect(0, 0, width, height);

    if (timestamp - lastLaunch > 1100) {
        if (!document.hidden) {
            launchFirework(
                Math.random() * width,
                Math.random() * height * 0.55 + 40
            );
        }

        lastLaunch = timestamp;
    }

    // Update rockets
    rockets = rockets.filter(rocket => {
        const exploded = rocket.update();
        rocket.draw();

        if (exploded) {
            explode(rocket.x, rocket.y, rocket.color);
            return false;
        }

        return true;
    });

    // Update particles
    particles = particles.filter(particle => {
        particle.update();
        particle.draw();

        return particle.alpha > 0;
    });

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// COUNTDOWN

const targetDate = new Date(2027, 0, 1, 0, 0, 0).getTime();

function updateCountdown() {
    const now = Date.now();
    const difference = targetDate - now;

    if (difference <= 0) {
        document.getElementById("countdownTitle")
            .textContent = "✨ WELCOME TO 2027 ✨";

        document.getElementById("countdown")
            .innerHTML = "<h3>THE CELEBRATION IS HERE!</h3>";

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

// CELEBRATION MUSIC
// Original melody created with Web Audio API.
// No external music file is required.

let audioContext = null;
let musicPlaying = false;
let musicTimer = null;
let noteIndex = 0;

const musicButton = document.getElementById("musicButton");

const melody = [
    [523.25, 0.25],
    [659.25, 0.25],
    [783.99, 0.35],
    [1046.50, 0.45],
    [783.99, 0.25],
    [880.00, 0.25],
    [987.77, 0.35],
    [1174.66, 0.5],
    [1046.50, 0.3],
    [987.77, 0.3],
    [783.99, 0.4],
    [659.25, 0.5]
];

function playNote(frequency, duration) {
    if (!audioContext || !musicPlaying) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        0.10,
        audioContext.currentTime + 0.04
    );

    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration + 0.05);
}

function startMusic() {
    if (!audioContext) {
        const AudioClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioClass) {
            musicButton.textContent = "Audio unavailable";
            return;
        }

        audioContext = new AudioClass();
    }

    audioContext.resume().then(() => {
        musicPlaying = true;
        musicButton.textContent = "♫ Music ON";

        noteIndex = 0;

        playNote(...melody[noteIndex]);

        musicTimer = setInterval(() => {
            noteIndex = (noteIndex + 1) % melody.length;

            playNote(...melody[noteIndex]);
        }, 330);
    }).catch(error => {
        console.log("Audio could not start:", error);
    });
}

function stopMusic() {
    musicPlaying = false;

    clearInterval(musicTimer);

    if (audioContext) {
        audioContext.suspend();
    }

    musicButton.textContent = "♫ Music OFF";
}

musicButton.addEventListener("click", () => {
    if (musicPlaying) {
        stopMusic();
    } else {
        startMusic();
    }
});

// REVEAL PERSONAL WISH

const wishButton = document.getElementById("wishButton");
const surprise = document.getElementById("surprise");
const replayButton = document.getElementById("replayButton");

function celebration() {
    for (let i = 0; i < 12; i++) {
        setTimeout(() => {
            launchFirework(
                Math.random() * width,
                Math.random() * height * 0.6 + 30
            );
        }, i * 180);
    }
}

wishButton.addEventListener("click", () => {
    surprise.classList.remove("hidden");

    wishButton.classList.add("hidden");
    replayButton.classList.remove("hidden");

    celebration();

    surprise.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    // Start the celebration music after user interaction.
    if (!musicPlaying) {
        startMusic();
    }
});

replayButton.addEventListener("click", () => {
    celebration();

    surprise.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

// CLICK ON THE SKY TO CREATE FIREWORKS

canvas.addEventListener("pointerdown", event => {
    launchFirework(
        event.clientX,
        event.clientY
    );
});
