(() => {
  let soundOn = true;
  let audioContext = null;
  const particleCanvas = document.getElementById("particleField");
  const ctx = particleCanvas.getContext("2d");
  let particles = [];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ensureAudio = () => {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  };

  const tone = (type) => {
    if (!soundOn) return;
    const context = ensureAudio();
    const osc = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    const map = {
      pop: [580, 210, 0.12],
      tick: [920, 680, 0.035],
      stamp: [240, 120, 0.1],
      chime: [660, 990, 0.08],
      swoosh: [1400, 260, 0.075]
    };
    const config = map[type] || map.pop;
    osc.type = type === "tick" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(config[0], now);
    osc.frequency.exponentialRampToValueAtTime(config[1], now + 0.12);
    gain.gain.setValueAtTime(config[2], now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  };

  const resizeCanvas = () => {
    const ratio = window.devicePixelRatio || 1;
    particleCanvas.width = window.innerWidth * ratio;
    particleCanvas.height = window.innerHeight * ratio;
    particleCanvas.style.width = window.innerWidth + "px";
    particleCanvas.style.height = window.innerHeight + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const createParticles = () => {
    const count = Math.min(90, Math.floor(window.innerWidth / 18));
    particles = Array.from({ length: count }, () => {
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 2.2 + 0.8,
        speed: Math.random() * 0.22 + 0.05,
        hue: Math.random() * 80 + 270,
        alpha: Math.random() * 0.28 + 0.08
      };
    });
  };

  const drawParticles = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((particle) => {
      ctx.beginPath();
      ctx.fillStyle = "hsla(" + particle.hue + ", 78%, 72%, " + particle.alpha + ")";
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      if (!prefersReducedMotion) {
        particle.y += particle.speed;
        particle.x += Math.sin(particle.y * 0.01) * 0.12;
        if (particle.y > window.innerHeight + 10) particle.y = -10;
      }
    });
    requestAnimationFrame(drawParticles);
  };

  const revealElements = () => {
    document.querySelectorAll(".reveal").forEach((element, index) => {
      window.setTimeout(() => {
        element.classList.add("is-visible");
      }, 90 + index * 80);
    });
  };

  const showToast = (text) => {
    const toast = document.getElementById("toast");
    toast.textContent = text;
    toast.classList.add("is-visible");
    window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 1400);
  };

  const copyTokens = () => {
    const code = document.getElementById("tokenCode").textContent;
    navigator.clipboard.writeText(code).then(() => {
      tone("chime");
      showToast("Tokens copied");
    }).catch(() => {
      showToast("Copy unavailable");
    });
  };

  const initTilt = () => {
    if (prefersReducedMotion) return;
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = "rotateX(" + (-py * 4).toFixed(2) + "deg) rotateY(" + (px * 5).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  };

  const initPointerAura = () => {
    document.addEventListener("pointermove", (event) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 12;
      const y = (event.clientY / window.innerHeight - 0.5) * 12;
      document.documentElement.style.setProperty("--tilt-x", x + "px");
      document.documentElement.style.setProperty("--tilt-y", y + "px");
    });
  };

  document.querySelectorAll("[data-sound]").forEach((button) => {
    button.addEventListener("click", () => {
      tone(button.dataset.sound);
    });
  });

  document.querySelectorAll(".primary-action, .ghost-action").forEach((button) => {
    button.addEventListener("pointerdown", () => {
      button.style.transform = "translate(4px, 5px) scale(0.98)";
      button.style.boxShadow = "3px 4px 0 var(--ink)";
    });
    button.addEventListener("pointerup", () => {
      window.setTimeout(() => {
        button.style.transform = "";
        button.style.boxShadow = "";
      }, 120);
    });
    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
      button.style.boxShadow = "";
    });
  });

  document.getElementById("soundToggle").addEventListener("click", (event) => {
    soundOn = !soundOn;
    event.currentTarget.classList.toggle("is-muted", !soundOn);
    event.currentTarget.querySelector("span").textContent = soundOn ? "sound" : "muted";
    if (soundOn) tone("pop");
  });

  document.getElementById("copyTokens").addEventListener("click", copyTokens);

  resizeCanvas();
  createParticles();
  drawParticles();
  revealElements();
  initTilt();
  initPointerAura();
  window.addEventListener("resize", () => {
    resizeCanvas();
    createParticles();
  });
})();
