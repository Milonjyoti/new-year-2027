
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let width, height;
let particles = [];
let rockets = [];

function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// Create fireworks particles
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.alpha = 1;
        this.gravity = 0.045;
        this.size = Math.random() * 2.5 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        this.vy += this.gravity;

        this.vx *= 0.985;
        this.vy *= 0.985;

        this.alpha -= 0.012;
    }

    draw() {
        ctx.save();

        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 12;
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

// Launch a firework
function explode(x, y) {
    const colors = [
        "#FFD700",
        "#FF4D6D",
        "#00E5FF",
        "#FFFFFF",
        "#B388FF",
        "#FF9F43"
    ];

    const color = colors[
        Math.floor(Math.random() * colors.length)
    ];

    for (let i = 0; i < 90; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// Small automatic fireworks
function randomFirework() {
    const x = Math.random() * width;
    const y = Math.random() * height * 0.65 + 30;

    explode(x, y);
}

// Animation loop
function animate() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((particle, index) => {
        particle.update();
        particle.draw();

        if (particle.alpha <= 0) {
            particles.splice(index, 1);
        }
    });

    requestAnimationFrame(animate);
}

animate();

// Automatic fireworks
setInterval(() => {
    if (document.hidden) return;

    randomFirework();

}, 1300);

// Click to reveal personal wish
const wishButton = document.getElementById("wishButton");
const surprise = document.getElementById("surprise");

wishButton.addEventListener("click", () => {

    surprise.classList.remove("hidden");

    wishButton.textContent = "🎆 Your wish is unlocked!";

    wishButton.disabled = true;

    // Special fireworks celebration
    for (let i = 0; i < 8; i++) {
        setTimeout(() => {
            explode(
                Math.random() * width,
                Math.random() * height * 0.65 + 30
            );
        }, i * 250);
    }

    surprise.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

// Click anywhere on the background for fireworks
document.addEventListener("click", (event) => {
    if (event.target === canvas) {
        explode(event.clientX, event.clientY);
    }
});
