(() => {
  const canvas = document.querySelector("#tree-scene");
  const context = canvas.getContext("2d");
  const snowCanvas = document.querySelector("#scene-snow");
  const snowContext = snowCanvas.getContext("2d");
  const backdrop = document.createElement("canvas");
  const backdropContext = backdrop.getContext("2d");
  const track = document.querySelector(".tree-track");
  const greeting = document.querySelector(".scene-copy");
  const header = document.querySelector(".site-header");
  const sleigh = document.querySelector("#sleigh-arrival");
  const ornament = document.querySelector("#tree-card");
  const giftHotspot = document.querySelector("#green-gift");
  const progressFill = document.querySelector("#progress-fill");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const turn = Math.PI * 2;
  const frameInterval = 1000 / 60;
  const sceneDuration = 6000;
  const departureDuration = 2200;
  const heartStart = 2.15;
  const heartEnd = 4.15;
  const heartFade = 4.85;
  const heartGone = 6.27;
  const exitDuration = 1.24;
  const exitTail = 0.48;
  const farewellEnd = heartGone + exitDuration * (1 + exitTail);
  const launchEnd = 1.25;
  const meteorReturn = 5.65;
  const touchdown = 6.85;
  const sparkRelease = 0.045;
  const starArrival = 0.21;
  const lightingStart = 0.35;
  const sleighStart = 0.46;
  const lightingEnd = 0.90;

  if (!context || !snowContext || !backdropContext) return;

  // Keep the distant forest and snowbank out of the animation loop.
  backdrop.id = "tree-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  canvas.before(backdrop);

  let seed = 743806150;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const garnet = makeBauble("#e88464", "#a23836", "#501e25");
  const champagne = makeBauble("#ffdf9c", "#ca8f48", "#734523");
  const rose = makeBauble("#f5b7a0", "#ca746c", "#793f43");
  const velvet = makeBow();
  const topper = makeTopper();
  const winterTopper = makeTopper(true);
  // Stagger the ornaments halfway between successive turns of the light strand.
  const decorations = [
    [0.160, champagne], [0.211, garnet], [0.262, rose], [0.304, garnet],
    [0.342, velvet], [0.380, champagne], [0.419, garnet], [0.454, velvet],
    [0.487, champagne], [0.520, rose], [0.552, velvet], [0.584, champagne],
    [0.614, garnet], [0.644, rose], [0.673, champagne], [0.701, velvet],
    [0.730, champagne], [0.757, garnet], [0.785, velvet], [0.811, champagne],
    [0.837, garnet], [0.863, champagne], [0.889, garnet], [0.915, rose],
  ].map(([height, image], i) => ({
    height: height + 0.008 * Math.sin(i * 2.4),
    angle: garlandAngle(height) + Math.PI,
    image,
    size: (image === velvet ? 16 + height * 7 : 6.4 + height * 3.6) * (1 + 0.1 * Math.cos(i * 4)),
  }));
  const flakes = Array.from({ length: 100 }, () => ({
    x: random(),
    y: random(),
    speed: 0.022 + random() * 0.061,
    size: 0.6 + random() * 2,
    drift: random() * turn,
  }));
  const forest = [27, 18].map((count) => Array.from({ length: count }, (_, index) => ({
    x: (index + random() * 0.85) / count,
    size: 0.48 + random() * 0.52,
  })));
  const skyStars = Array.from({ length: 76 }, () => ({
    x: random(), y: random(), phase: random() * turn, size: 0.5 + random() ** 3 * 1.2,
  }));
  const cabinButton = document.querySelector("#cabin-light");
  const cabin = {
    lit: false, warmth: 0, litAt: 0, lastFrame: 0,
    gable: new Path2D("M-27 0 V-17 L-13 -33 L2 -17 V0 Z"),
    roof: new Path2D("M-13 -33 L16 -33 L31 -16 L2 -16 Z"),
    snow: new Path2D("M-32 -15 L-14 -36 Q-4 -35 16 -36 L33 -16 Q23 -13 15 -16 Q8 -14 1 -15 L-13 -31 L-28 -14 Z"),
  };
  let farewellSparks;
  const farewellPool = Array.from({ length: 108 }, (_, i) => ({
    x: (random() - 0.5) * (i % 3 ? 3 : 15),
    y: (random() - 0.5) * (i % 3 ? 3 : 15),
    speedX: (random() - 0.5) * 42,
    speedY: 9 + random() * 28,
    size: 0.85 + random() * 1.35,
    color: random() < 0.6 ? 3 : 0,
  }));
  const pointerDust = [];
  const spinDust = [];
  let dustCarry = 0;
  const snowTracks = [];
  const snowLine = 0.835;
  track.style.setProperty("--snow-line", snowLine * 100 + "%");
  let lastPointer = null;
  const lightColors = [
    ["#ffc45c", "#fff0b4"],
    ["#ff654e", "#ffd1a8"],
    ["#87dcb7", "#e4ffe8"],
    ["#f596b1", "#ffe4ee"],
  ];
  const sparkRibbons = [
    { clusters: 22, tail: 6, phase: 0.03, speed: 0.038, angle: 0.91, radius: 1.04, opacity: 0.94, colors: [0, 0, 3, 0, 2] },
    { clusters: 16, tail: 4, phase: 0.08, speed: -0.024, angle: -0.95, radius: 1.07, opacity: 0.70, colors: [3, 0, 3, 3] },
  ];
  const wireOpacity = [0.16, 0.42, 0.73, 1];
  const bulbColors = [0, 0, 3, 0, 2, 0, 1, 0];
  const bulbs = Array.from({ length: 92 }, (_, i) => ({
    position: i / 91, color: bulbColors[i % bulbColors.length],
  }));
  const halos = lightColors.map(([color]) => makeGlow(24, color, [[0, "e8"], [0.18, "80"], [0.46, "24"]]));
  const washes = ["#ffbd5e", "#ff937e", "#b2e3c5", "#ffa6a3"].map(color =>
    makeGlow(40, color, [[0, "ff"], [0.30, "95"], [0.65, "28"]])
  );

  function makeGlow(r, color, stops) {
    const image = document.createElement("canvas");
    image.width = image.height = r * 2;
    const pen = image.getContext("2d");
    const falloff = pen.createRadialGradient(r, r, 0, r, r, r);
    for (const [position, alpha] of stops) falloff.addColorStop(position, color + alpha);
    falloff.addColorStop(1, color + "00");
    pen.fillStyle = falloff;
    pen.fillRect(0, 0, image.width, image.height);
    return image;
  }

  const fir = growFir();
  const stillCanopy = document.createElement("canvas");
  const movingCanopy = document.createElement("canvas");
  const lightMap = document.createElement("canvas");
  let canopy = stillCanopy;
  let lastRotation = null;
  let width = 0;
  let height = 0;
  let mobile = false;
  let textBounds;
  let skyTop = 0;
  let musicPulse = 0;
  let centerX = 0;
  let treeTop = 0;
  let treeHeight = 0;
  let treeWidth = 0;
  let presents = [];
  let scale = 1;
  let sleighWidth = 0;
  let landingY = 0;
  let flightStart = null;
  let departureStart = null;
  let showerStart = null;
  let winterStar = false;
  let heartTrail, sleighTrail, exitTrail, launchTrail, returnTrail;
  let canRotate = false;
  let gesture = null;
  let yaw = 0;
  let targetYaw = 0;
  let frame = 0;
  let lastFrame = -Infinity;
  let nextFrame = 0;
  let lastProgress = -1;
  let lastDeparture = -1;
  let visible = true;
  let pausedAt = null;

  const clamp = (n) => Math.max(0, Math.min(1, n));
  function ramp(from, to, value) {
    const fraction = clamp((value - from) / (to - from));
    return fraction * fraction * (3 - 2 * fraction);
  }

  function starY() {
    return treeTop - 5 * scale;
  }

  function updateSize() {
    // Keep the last painted frame behind a dialog until we can redraw it.
    if (pausedAt !== null && width) return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    if (bounds.width === width && bounds.height === height) return;
    width = bounds.width;
    height = bounds.height;
    snowTracks.length = 0;
    spinDust.length = 0;
    dustCarry = 0;
    pointerDust.length = 0;
    lastPointer = null;
    mobile = width <= 750 && height >= width;
    textBounds = greeting.getBoundingClientRect();
    skyTop = header.getBoundingClientRect().bottom + 10;
    // Limit pixel work on large HiDPI displays. Snowflakes need fewer pixels.
    const density = Math.min(window.devicePixelRatio || 1, width < 500 ? 1.65 : 1.8,
      Math.sqrt(2400000 / (width * height)));
    const snowDensity = Math.min(density, 1.25);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    snowCanvas.width = Math.round(width * snowDensity);
    snowCanvas.height = Math.round(height * snowDensity);
    context.setTransform(density, 0, 0, density, 0, 0);
    snowContext.setTransform(snowDensity, 0, 0, snowDensity, 0, 0);

    centerX = width * (mobile ? 0.5 : 0.683);
    if (mobile) {
      treeTop = Math.max(textBounds.bottom + 32, height * 0.272, height * 0.822 - width * 1.03);
      treeHeight = Math.max(height * 0.24, height * 0.822 - treeTop);
    } else {
      treeHeight = Math.min(height * 0.69, width * 0.43);
      treeTop = Math.max(skyTop + Math.min(23, height * 0.032), (height - treeHeight) * 0.46);
      treeHeight = Math.min(treeHeight, height * 0.84 - treeTop);
    }
    treeWidth = Math.min(treeHeight * 0.382, width * (mobile ? 0.435 : 0.235));
    const firDensity = Math.min(density, 1.5, 880 / treeHeight);
    stillCanopy.width = Math.ceil(treeWidth * 2.4 * firDensity);
    stillCanopy.height = Math.ceil(treeHeight * 1.14 * firDensity);
    const motionDensity = Math.min(firDensity, 0.8, 350 / treeHeight);
    movingCanopy.width = Math.ceil(treeWidth * 2.4 * motionDensity);
    movingCanopy.height = Math.ceil(treeHeight * 1.14 * motionDensity);
    lightMap.width = Math.ceil(treeWidth * 1.2);
    lightMap.height = Math.ceil(treeHeight * 0.57);
    lightMap.getContext("2d").scale(0.5, 0.5);
    lastRotation = null;
    lastProgress = -1;
    scale = Math.min(1.1, Math.max(0.6, treeHeight / 550));
    positionGifts();
    sleighWidth = mobile ? Math.min(width * 0.91, 430) : Math.min(Math.max(width * 0.40, 260), 580, height * 0.85);
    sleigh.style.width = sleighWidth + "px";
    landingY = height * (mobile ? 0.88 : 0.90) - sleighWidth / 4;
    positionCabin();
    positionTrails();
    paintBackdrop(density);
    requestPaint();
  }

  function paintBackdrop(density) {
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const pen = backdropContext;
    pen.setTransform(density, 0, 0, density, 0, 0);
    const layers = [
      { ground: 0.79, high: 0.12, fill: "#284d416e" },
      { ground: 0.86, high: 0.16, fill: "#142f2ae8" },
    ];

    for (let layer = 0; layer < layers.length; layer++) {
      const { ground, high, fill } = layers[layer];
      const horizon = (x) => height * (ground + Math.sin(x * turn * 1.12 + layer) * 0.025);
      pen.beginPath();
      pen.moveTo(0, height);
      for (let step = 0; step <= 40; step++) pen.lineTo(width * step / 40, horizon(step / 40));
      pen.lineTo(width, height);
      pen.closePath();
      for (const pine of forest[layer]) {
        const x = pine.x * width;
        const base = horizon(pine.x) + 1;
        const tall = Math.min(height * high, width * 0.18) * pine.size;
        pen.moveTo(x, base - tall);
        for (const [spread, level] of [[0.16, 0.50], [0.10, 0.47], [0.23, 0.75], [0.13, 0.70], [0.29, 1]]) {
          pen.lineTo(x + tall * spread, base - tall * (1 - level));
        }
        pen.lineTo(x - tall * 0.29, base);
        for (const [spread, level] of [[0.13, 0.70], [0.23, 0.75], [0.10, 0.47], [0.16, 0.50]]) {
          pen.lineTo(x - tall * spread, base - tall * (1 - level));
        }
        pen.closePath();
      }
      pen.fillStyle = fill;
      pen.fill();
    }

    // A moonlit bank with a darker foreground keeps the controls legible.
    const ground = pen.createLinearGradient(0, height * snowLine, 0, height);
    ground.addColorStop(0, "#92bdb596");
    ground.addColorStop(0.26, "#64918eb3");
    ground.addColorStop(0.63, "#315452db");
    ground.addColorStop(1, "#091f1c");
    pen.fillStyle = ground;
    pen.beginPath();
    pen.moveTo(0, height * 0.82);
    pen.bezierCurveTo(width * 0.28, height * 0.805, width * 0.66, height * 0.885, width, height * 0.816);
    pen.lineTo(width, height);
    pen.lineTo(0, height);
    pen.fill();
    pen.fillStyle = "#c3e8db17";
    pen.beginPath();
    pen.moveTo(0, height * 0.852);
    pen.bezierCurveTo(width * 0.24, height * 0.81, width * 0.8, height * 0.92, width, height * 0.85);
    pen.bezierCurveTo(width * 0.74, height * 0.95, width * 0.22, height * 0.83, 0, height * 0.866);
    pen.fill();
    for (let i = 0; i < width / 3; i++) {
      const x = (i * 0.61803 % 1) * width;
      const y = (0.85 + Math.sin(i * 9.71) ** 2 * 0.14) * height;
      pen.fillStyle = i % 6 ? "#d7fff21a" : "#ffefbe76";
      pen.fillRect(x, y, 0.7 + i % 3 * 0.6, 1);
    }
  }

  function bezier(start, first, second, end, t) {
    const remaining = 1 - t;
    return remaining ** 3 * start + 3 * remaining ** 2 * t * first
      + 3 * remaining * t ** 2 * second + t ** 3 * end;
  }

  function flightPose(progress) {
    // Ease out at the landing point while following one uninterrupted arc.
    const t = progress + progress * progress * (1 - progress);
    return {
      x: bezier(width * 0.985, width * 0.955, centerX + width * 0.084, centerX, t),
      y: bezier(height * 0.068, height * 0.12, landingY - height * 0.17, landingY, t),
      scale: 0.15 + 0.85 * ramp(0.05, 0.94, progress),
      bank: -9 * (1 - ramp(0.12, 0.95, progress)),
      opacity: ramp(0, 0.12, progress),
    };
  }

  function departurePose(progress) {
    const t = progress * (0.45 + 0.55 * progress);
    return {
      x: bezier(centerX, centerX - width * 0.10, width * 0.18, -width * 0.25, t),
      y: bezier(landingY, landingY + height * 0.015, height * 0.60, height * 0.42, t),
      scale: 1 - 0.42 * ramp(0.08, 1, progress),
      bank: 8 * ramp(0.14, 0.80, progress),
      opacity: 1 - ramp(0.85, 1, progress),
    };
  }

  function drawLight(x, y, size, color, alpha) {
    const radius = size * 5.6;
    context.globalAlpha = alpha;
    context.drawImage(halos[color], x - radius, y - radius, radius * 2, radius * 2);
    context.fillStyle = lightColors[color][1];
    context.beginPath();
    context.arc(x, y, size, 0, turn);
    context.fill();
    context.globalAlpha = 1;
  }

  function makeTopper(winter = false) {
    const image = document.createElement("canvas");
    image.width = image.height = 128;
    const pen = image.getContext("2d");
    pen.translate(64, 64);
    const outline = new Path2D();
    const points = winter ? 8 : 5;
    const corners = Array.from({ length: points * 2 }, (_, i) => {
      const angle = i * Math.PI / points - Math.PI / 2;
      const distance = winter ? [60, 16, 37, 16][i % 4] : (i % 2 ? 25 : 60);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      outline.lineTo(x, y);
      return [x, y];
    });
    outline.closePath();
    pen.fillStyle = "#ffd982";
    pen.fill(outline);
    const facets = winter ? ["#77cfdb", "#fffcec", "#4fa7bb", "#fff3bb"] :
      ["#ed9c36", "#fffbe3", "#cc661d", "#ffdf72", "#b95a22",
      "#fff2a3", "#dd7935", "#ffedac", "#f6a238", "#fffde9"];
    corners.forEach(([x, y], index) => {
      const next = corners[(index + 1) % corners.length];
      const tip = index % 2 ? next : [x, y];
      const metal = pen.createLinearGradient(0, 0, ...tip);
      metal.addColorStop(0, "#fff7b8");
      metal.addColorStop(0.46, facets[index % facets.length]);
      metal.addColorStop(1, winter ? "#e3ffff" : (index % 2 ? "#fff7be" : "#ffb04e"));
      pen.fillStyle = metal;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(x, y);
      pen.lineTo(...next);
      pen.fill();
    });
    pen.lineWidth = 2.8;
    pen.lineJoin = "round";
    pen.strokeStyle = "#ffefb4";
    pen.stroke(outline);
    return image;
  }

  function drawStar(x, y, radius, time, amount, winter = false) {
    if (winter) radius *= 1.19;
    const strength = 0.84 + Math.sin(time * 1.4) * 0.12 + musicPulse * 0.16;
    const glow = radius * (3.65 + musicPulse * 1.2);
    context.save();
    context.globalAlpha = clamp(strength) * amount;
    context.drawImage(halos[winter ? 2 : 0], x - glow, y - glow, glow * 2, glow * 2);
    context.globalAlpha = amount;
    const half = radius * 64 / 60;
    context.drawImage(winter ? winterTopper : topper, x - half, y - half, half * 2, half * 2);
    const shine = ramp(0.58, 1, Math.sin(time * 1.8));
    drawSparkle(x, y, radius * (0.22 + 0.3 * shine), 0, amount * (0.42 + 0.4 * shine));
    drawGlint(x - radius * 0.88, y - radius * 0.29, radius * 0.075, 0, amount * shine);
    context.restore();
  }

  function drawGround(lighting) {
    const ground = treeTop + treeHeight + 13 * scale;
    context.save();
    context.translate(centerX, ground);
    context.scale(1, 0.21);
    const size = treeWidth * 1.69;
    const glow = context.createRadialGradient(0, 0, 0, 0, 0, size);
    glow.addColorStop(0, "rgba(212, 163, 95, " + (lighting * 0.27) + ")");
    glow.addColorStop(0.45, "#191d1735");
    glow.addColorStop(1, "#8fc0b100");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(0, 0, size, 0, turn);
    context.fill();
    context.restore();

    // Lower lights cast long, diffuse pools across the snow in front of the trunk.
    if (lighting > 0.68) {
      context.save();
      context.globalCompositeOperation = "screen";
      for (const bulb of bulbs) {
        if (bulb.position < 0.69 || !bulb.power) continue;
        const near = ramp(0.69, 0.97, bulb.position);
        const y = ground + treeHeight * (0.008 + 0.046 * bulb.depth);
        const spread = treeWidth * (0.39 - near * 0.15);
        context.globalAlpha = bulb.power * (0.09 + near * 0.29);
        context.drawImage(washes[bulb.color], bulb.x - spread, y - spread * 0.52, spread * 2, spread * 1.04);
        if (near > 0.25) {
          for (let i = 1; i <= 5; i++) {
            const scatter = Math.sin(bulb.position * 749 + i * 13.3);
            context.globalAlpha = near * bulb.power * (0.35 + scatter * 0.23);
            context.fillStyle = "#ffedbc";
            context.fillRect(bulb.x + scatter * spread * 0.39, y + (i - 2) * scale * 4, 2.2 * scale, scale);
          }
        }
      }
      context.restore();
    }

    const trunkTop = treeTop + treeHeight * 0.84;
    const trunkBottom = ground - scale;
    const bark = context.createLinearGradient(centerX - 11 * scale, 0, centerX + 11 * scale, 0);
    bark.addColorStop(0, "#3d3027");
    bark.addColorStop(0.54, "#6b513b");
    bark.addColorStop(1, "#483529");
    context.fillStyle = bark;
    context.beginPath();
    context.moveTo(centerX - 7 * scale, trunkTop);
    context.lineTo(centerX + 7 * scale, trunkTop);
    context.quadraticCurveTo(centerX + 6 * scale, trunkBottom - 9 * scale, centerX + 11 * scale, trunkBottom);
    context.quadraticCurveTo(centerX, trunkBottom + 3 * scale, centerX - 11 * scale, trunkBottom);
    context.quadraticCurveTo(centerX - 6 * scale, trunkBottom - 9 * scale, centerX - 7 * scale, trunkTop);
    context.closePath();
    context.fill();
  }

  // Build small fir sprays once. The stem and needles share a local axis,
  // so the same spray can follow a twig at any angle and depth.
  function makeSpray(shade, frost) {
    const image = document.createElement("canvas");
    image.width = 144;
    image.height = 96;
    const pen = image.getContext("2d");
    pen.translate(8, 48);
    const greens = [
      ["#041814", "#06251f", "#0b362a", "#184536", "#34654d"],
      ["#07231f", "#10392f", "#18513e", "#2b6b50", "#739c74"],
      ["#0e3229", "#184b3d", "#28694c", "#53966f", "#adc197"],
    ][shade];
    pen.lineCap = "round";
    function stroke(x, y, u, v, weight, color) {
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(u, v);
      pen.lineWidth = weight;
      pen.strokeStyle = color;
      pen.stroke();
    }

    const bend = random() * 12 - 6;
    const shoots = [];
    for (let i = 0; i < 9; i++) {
      const t = i / 9;
      for (const side of [-1, 1]) {
        const x = 93 * t + random() * 6;
        const y = bend * t;
        const u = x + (26 + random() * 24) * (1 - t * 0.73);
        const v = y + side * (19 + random() * 12) * (1 - t * 0.83);
        shoots.push({ x, y, u, v });
      }
    }
    shoots.push({ x: 55, y: bend * 0.5, u: 111, v: bend });
    stroke(0, 0, 107, bend, 9, greens[0]);
    for (const { x, y, u, v } of shoots) stroke(x, y, u, v, 8, greens[0]);
    for (const { x, y, u, v } of shoots) {
      stroke(x, y, u, v, 4, greens[1]);
      const angle = Math.atan2(v - y, u - x);
      for (let j = 0; j < 34; j++) {
        const t = j / 34;
        const a = angle + (j % 2 ? 1 : -1) * (0.35 + random() * 0.85) * (1 - t * 0.45);
        const length = (9 + random() * 12) * (1 - t * 0.25);
        const px = x + (u - x) * t;
        const py = y + (v - y) * t;
        const tone = Math.floor(random() * 2.8 + t * 1.4);
        stroke(px, py, px + Math.cos(a) * length, py + Math.sin(a) * length, 0.9 + random() * 1.6, greens[tone]);
      }
    }

    // Patches of powder sit on the shoots, leaving dark needles between them.
    for (const { x, y, u, v } of shoots) {
      if (random() > frost) continue;
      const tint = random() < 0.14 ? "#f6c9c5" : random() < 0.3 ? "#ffe5bb" : "#d4ebe4";
      pen.globalAlpha = 0.68;
      for (let i = 0; i < 11; i++) {
        const t = 0.3 + random() * 0.8;
        const px = x + (u - x) * t + random() * 4;
        const py = y + (v - y) * t + random() * 5 - 2.5;
        const r = 1 + random() * 3;
        stroke(px, py + 1.8, px + r, py + 1.8, r * 1.7, "#69958e");
        stroke(px, py, px + r * 1.8, py - 0.5, r * 1.2, tint);
      }
    }
    return image;
  }

  function growFir() {
    const sprays = [0, 1, 2].map(shade =>
      [0, 0, 0, 0.16, 0.29, 0.55].map(frost => makeSpray(shade, frost))
    );
    // Each whorl is a ring of drooping boughs with a slightly raised tip.
    const levels = [0.915, 0.804, 0.694, 0.594, 0.504, 0.422, 0.346, 0.274, 0.208, 0.145, 0.092, 0.047];
    const rings = levels.map((level, tier) => {
      const count = Math.round(6 + level * 15);
      const ring = Array.from({ length: count }, (_, i) => {
        const angle = (i + random() * 0.42) * turn / count + tier * 2.4;
        const reach = Math.pow(level, 0.88) * (0.93 + random() * 0.13);
        const end = level + (random() - 0.5) * Math.min(0.042, level * 0.2);
        const drop = Math.min(end * 0.98, 0.07 + level * 0.095);
        const along = t => end - drop * (1 - t) ** 1.35;
        const twigs = [];
        function addTwig(start, finish, side, lift, shade, variant) {
          twigs.push({
            start: start * reach, y: along(start),
            end: finish * reach, tip: along(finish) + lift, side: side * reach,
            image: sprays[shade][variant],
          });
        }
        addTwig(Math.min(level * 0.58, 0.32), 0.91, 0, 0, 0, 1);
        addTwig(0.59, 1, 0, -drop * 0.105, 1, Math.floor(random() * 6));
        for (let j = 0; j < 3; j++) {
          const start = 0.68 - j * 0.13;
          for (const side of [-1, 1]) {
            const span = (0.12 + random() * 0.11) * side;
            const lift = (random() - 0.30) * 0.28 * drop;
            const shade = random() < 0.35 ? 2 : 1;
            const variant = Math.floor(random() * 6);
            addTwig(start, start + 0.19 + random() * 0.12, span, lift, shade, variant);
          }
        }
        return { angle, twigs, reach };
      });
      return { level, ring };
    });
    return { rings, leader: sprays[1][1] };
  }

  function drawFir(rotation, moving) {
    // A small change of angle moves even the longest branch by less than a pixel.
    // Always resolve the exact pose at full detail when the tree settles.
    const surface = moving ? movingCanopy : stillCanopy;
    if (lastRotation === null || canopy !== surface ||
        Math.abs(rotation - lastRotation) * treeWidth > (moving ? 1 : 0)) {
      canopy = surface;
      lastRotation = rotation;
      const pen = canopy.getContext("2d");
      pen.imageSmoothingEnabled = !moving;
      const unit = canopy.width / 2.4;
      const vertical = unit * treeHeight / treeWidth;
      const origin = canopy.width / 2;
      const top = vertical * 0.05;
      pen.resetTransform();
      pen.clearRect(0, 0, canopy.width, canopy.height);
      // The inner mass stays in shadow. Only the outer sprays need projection.
      pen.fillStyle = "#092b24";
      pen.beginPath();
      pen.moveTo(origin, top);
      pen.lineTo(origin - unit * 0.77, top + vertical * 0.89);
      pen.quadraticCurveTo(origin, top + vertical * 0.996, origin + unit * 0.77, top + vertical * 0.89);
      pen.fill();
      for (const { level, ring } of fir.rings) {
        // Occlusion where an upper layer overhangs the next one.
        const radius = unit * Math.pow(level, 0.88);
        const depth = vertical * (0.038 + level * 0.05);
        pen.setTransform(radius * 1.19, 0, 0, depth, origin, top + vertical * level);
        pen.globalCompositeOperation = "source-atop";
        const shadow = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
        shadow.addColorStop(0, "#011812e0");
        shadow.addColorStop(0.63, "#01181291");
        shadow.addColorStop(1, "#01181200");
        pen.fillStyle = shadow;
        pen.fillRect(-1, -1, 2, 2);
        pen.globalCompositeOperation = "source-over";
        for (const bough of ring) {
          bough.dx = Math.cos(rotation + bough.angle);
          bough.dz = Math.sin(rotation + bough.angle);
          bough.depth = bough.dz * bough.reach;
        }
        ring.sort((a, b) => a.depth - b.depth);
        for (const { dx, dz, twigs } of ring) {
          if (dz < -0.54) continue;
          pen.globalAlpha = ramp(-0.54, -0.23, dz);
          for (const twig of twigs) {
            const x = origin + unit * dx * twig.start;
            const y = top + vertical * twig.y + unit * dz * twig.start * 0.15;
            const run = (twig.end - twig.start) * unit;
            const rise = (twig.tip - twig.y) * vertical;
            const vx = dx * run - dz * twig.side * unit;
            const vz = dz * run + dx * twig.side * unit;
            const vy = rise + vz * 0.15 + Math.max(0, vz) * (0.18 - 0.08 * level);
            const length = Math.hypot(vx, vy);
            const thickness = Math.hypot(length, vz * 0.83);
            const factor = thickness / Math.max(1, length) / 147;
            pen.setTransform(vx / 118, vy / 118, -vy * factor, vx * factor, x, y);
            pen.drawImage(twig.image, -8, -48);
          }
        }
        pen.globalAlpha = 1;
      }
      // The upright leader reaches into the star at every rotation.
      pen.setTransform(0, -vertical * 0.076 / 118, vertical * 0.046 / 96, 0, origin, top + vertical * 0.065);
      pen.drawImage(fir.leader, -8, -48);
      pen.resetTransform();
      const shade = pen.createLinearGradient(0, 0, canopy.width, canopy.height * 0.15);
      shade.addColorStop(0, "#88c4ac33");
      shade.addColorStop(0.42, "#eac8890c");
      shade.addColorStop(0.80, "#001e2052");
      shade.addColorStop(1, "#ed9e9730");
      pen.globalCompositeOperation = "source-atop";
      pen.fillStyle = shade;
      pen.fillRect(0, 0, canopy.width, canopy.height);
      pen.globalCompositeOperation = "source-over";
    }
    context.drawImage(canopy, centerX - treeWidth * 1.2, treeTop - treeHeight * 0.05,
      treeWidth * 2.4, treeHeight * 1.14);
  }

  function project(heightRatio, angle, radial = 1) {
    const radius = treeWidth * Math.pow(heightRatio, 0.88) * radial;
    const depth = Math.sin(angle);
    const offsetY = depth * radius * 0.15;
    const spaceAboveGround = treeHeight * (1 - heightRatio) * 0.76;
    return {
      x: centerX + Math.cos(angle) * radius,
      y: treeTop + treeHeight * heightRatio + Math.min(offsetY, spaceAboveGround),
      depth,
    };
  }

  // Paint satin ornaments and their fittings once, not on every frame.
  function makeBauble(highlight, body, shade) {
    const image = document.createElement("canvas");
    image.width = image.height = 96;
    const pen = image.getContext("2d");
    pen.translate(48, 52);
    const gold = pen.createLinearGradient(-9, 0, 9, 0);
    gold.addColorStop(0, "#9a5a22");
    gold.addColorStop(0.35, "#fff3be");
    gold.addColorStop(0.74, "#d79441");
    gold.addColorStop(1, "#ffdfa0");
    pen.strokeStyle = gold;
    pen.lineWidth = 2;
    pen.beginPath();
    pen.arc(0, -42, 5, 0, turn);
    pen.stroke();
    pen.fillStyle = gold;
    pen.fillRect(-9, -39, 18, 10);
    pen.fillRect(-11, -33, 22, 4);

    const satin = pen.createRadialGradient(-12, -16, 0, -6, -7, 40);
    satin.addColorStop(0, highlight);
    satin.addColorStop(0.55, body);
    satin.addColorStop(1, shade);
    pen.fillStyle = satin;
    pen.beginPath();
    pen.arc(0, 0, 32, 0, turn);
    pen.shadowColor = "#031812bd";
    pen.shadowBlur = 11;
    pen.shadowOffsetY = 5;
    pen.fill();
    pen.shadowColor = "transparent";
    pen.clip();

    // Flecks of brushed gold pick up the same soft light as the snowy tips.
    pen.fillStyle = "#ffdfac86";
    for (let i = 0; i < 85; i++) {
      const angle = i * 2.4;
      const r = 30 * Math.sqrt(i / 85);
      pen.fillRect(Math.cos(angle) * r, Math.sin(angle) * r, 1 + i % 3, 1.7);
    }
    pen.strokeStyle = "#ffca8470";
    pen.lineWidth = 3;
    pen.beginPath();
    pen.arc(0, 0, 29, 0.3, 2.05);
    pen.stroke();
    return image;
  }

  function makeBow() {
    const image = document.createElement("canvas");
    image.width = 160;
    image.height = 144;
    const pen = image.getContext("2d");
    pen.translate(80, 54);
    function satin(x1, y1, x2, y2, colors) {
      const gradient = pen.createLinearGradient(x1, y1, x2, y2);
      colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
      return gradient;
    }
    function ribbon(path, fill) {
      const shape = new Path2D(path);
      pen.fillStyle = fill;
      pen.fill(shape);
      pen.lineWidth = 1.6;
      pen.strokeStyle = "#f3b17f";
      pen.stroke(shape);
    }
    for (const sign of [-1, 1]) {
      pen.save();
      pen.scale(sign, sign === 1 ? 0.9 : 1);
      pen.shadowColor = "#100408a8";
      pen.shadowBlur = 10;
      pen.shadowOffsetY = 6;
      ribbon("M2 0 C18 10 13 44 48 53 L29 56 L25 75 Q6 54 -4 2 Z",
        satin(0, 0, 28, 62, ["#52091a", "#cb3542", "#7d0d2b", "#d93e46"]));
      ribbon("M4 -6 C23 -24 55 -51 65 -29 Q79 -4 61 17 Q45 32 4 7 Z",
        satin(6, 0, 62, -15, ["#6d0a22", "#e3494e", "#b11a36", "#ff7065", "#8e1027"]));
      pen.shadowColor = "transparent";
      pen.fillStyle = "#53071d";
      pen.fill(new Path2D("M9 6 Q45 -2 58 12 Q45 26 9 6"));
      pen.fillStyle = "#ffab818a";
      pen.fill(new Path2D("M5 -1 Q32 -19 51 -18 Q28 -12 5 2"));
      pen.restore();
    }
    ribbon("M-11 -11 Q0 -16 11 -9 L10 11 Q0 15 -10 11 Z",
      satin(-10, 0, 10, 0, ["#80112c", "#ff8065", "#b21d39", "#720d27"]));
    return image;
  }

  function reflectBulbs(point, radius, alpha) {
    let intensity = 0;
    let dx = 0;
    let dy = 0;
    const range = treeHeight * 0.155;
    for (const bulb of bulbs) {
      if (!bulb.power) continue;
      const x = bulb.x - point.x;
      const y = bulb.y - point.y;
      const distance = (x * x + y * y) / (range * range);
      if (distance >= 1) continue;
      const weight = (1 - distance) ** 3 * bulb.power;
      intensity += weight;
      dx += weight * x;
      dy += weight * y;
    }
    if (!intensity) return;
    const shift = radius * 0.6 / Math.max(range * 0.25 * intensity, Math.hypot(dx, dy));
    context.globalCompositeOperation = "screen";
    context.globalAlpha = alpha * 0.48 * (1 - Math.exp(-intensity));
    context.drawImage(washes[0], dx * shift - radius, dy * shift - radius, radius * 2, radius * 2);
  }

  function drawDecorations(rotation, lighting) {
    context.save();
    context.imageSmoothingQuality = "medium";
    for (const item of decorations) {
      const angle = item.angle + rotation;
      const point = project(item.height, angle, 0.68 + 0.12 * item.height);
      const front = ramp(-0.12, 0.38, point.depth);
      const reveal = ramp(item.height - 0.05, item.height + 0.05, lighting);
      const alpha = front * reveal;
      if (!alpha) continue;
      const radius = item.size * Math.min(scale, treeHeight / 400) * (0.85 + 0.15 * front);
      context.save();
      context.translate(point.x, point.y);
      context.globalAlpha = alpha;
      if (item.image === velvet) {
        context.rotate(0.17 * Math.sin(item.angle * 1.6) - 0.09 * Math.cos(angle));
        context.scale(0.68 + 0.32 * point.depth, 1);
        context.drawImage(velvet, -radius * 1.2, -radius * 0.81, radius * 2.4, radius * 2.16);
      } else {
        context.strokeStyle = "#ffdc97a6";
        context.lineWidth = 0.75 * scale;
        context.beginPath();
        context.moveTo(0, -radius * 1.42);
        context.lineTo(0, -radius * 2.05);
        context.stroke();
        context.drawImage(item.image, -radius * 1.5, -radius * 1.625, radius * 3, radius * 3);
        reflectBulbs(point, radius, alpha);
      }
      context.restore();
    }
    context.restore();
  }

  function garlandAngle(height) {
    return height * turn * 5.6 - 2.5;
  }

  function garlandPoint(progress, rotation, radial = 1) {
    const length = 0.095 + progress * 0.826;
    return project(length, garlandAngle(length) + rotation, radial * 0.91);
  }

  function drawMagic(progress, rotation) {
    if (progress <= sparkRelease || progress >= 0.99) return;
    const tipY = starY();
    const startX = Math.min(width * 0.95, centerX + width * 0.23);
    const startY = Math.max(height * 0.09, tipY - height * 0.075);
    const firstBulb = garlandPoint(0, rotation);
    const glow = ramp(sparkRelease, sparkRelease + 0.035, progress) * (1 - ramp(0.91, 0.99, progress));

    for (let spark = 17; spark >= 0; spark--) {
      const past = progress - spark * 0.0045;
      if (past < sparkRelease) continue;
      let point;
      if (past < starArrival) {
        const t = (past - sparkRelease) / (starArrival - sparkRelease);
        point = {
          x: bezier(startX, startX - width * 0.04, centerX + width * 0.04, centerX, t),
          y: bezier(startY, startY + height * 0.06, tipY - height * 0.035, tipY, t),
          depth: 1,
        };
      } else if (past < lightingStart) {
        const t = ramp(starArrival + 0.035, lightingStart, past);
        point = {
          x: centerX + (firstBulb.x - centerX) * t,
          y: tipY + (firstBulb.y - tipY) * t,
          depth: 1,
        };
      } else {
        point = garlandPoint(clamp((past - lightingStart) / (lightingEnd - lightingStart)), rotation);
      }
      const tail = 1 - spark / 18;
      const depth = 0.17 + 0.83 * ramp(-0.28, 0.21, point.depth);
      drawLight(point.x, point.y, (1.15 + tail * 2.9) * scale, 0, glow * depth * tail);
    }
  }

  // Calculate each bulb once so its core, nearby needles and reflected light
  // all follow the same position, musical pulse and reveal from top to bottom.
  function updateBulbs(time, rotation, lighting) {
    for (let i = 0; i < bulbs.length; i++) {
      const bulb = bulbs[i];
      const reveal = ramp(0, 0.075, lighting * 1.08 - bulb.position);
      bulb.power = 0;
      if (!reveal) continue;
      const point = garlandPoint(bulb.position, rotation);
      const front = ramp(-0.44, 0.32, point.depth);
      if (!front) continue;
      const wave = ramp(0.48, 1, Math.cos(bulb.position * turn * 2 - time * 1.3));
      const twinkle = Math.cos(time * 2.4 + i * 2.3);
      bulb.x = point.x;
      bulb.y = point.y;
      bulb.depth = point.depth;
      bulb.power = reveal * front * clamp(0.61 + twinkle * 0.17 + wave * 0.19 + musicPulse * 0.2);
      bulb.size = (2.35 + wave * 0.56 + musicPulse * 0.8) * scale;
      bulb.glint = ramp(0.94, 1, Math.cos(time * 1.53 + i * 4.6)) * wave;
    }
  }

  function lightBranches() {
    // Clip the reflected light to the current needles, including the gaps between them.
    const pen = lightMap.getContext("2d");
    const left = centerX - treeWidth * 1.2;
    const top = treeTop - treeHeight * 0.05;
    const w = treeWidth * 2.4;
    const h = treeHeight * 1.14;
    pen.clearRect(0, 0, lightMap.width * 2, lightMap.height * 2);
    for (const bulb of bulbs) {
      if (!bulb.power) continue;
      const spread = treeHeight * (0.06 + 0.053 * bulb.position);
      pen.globalAlpha = bulb.power * (0.69 + 0.28 * bulb.position);
      pen.drawImage(washes[bulb.color], bulb.x - left - spread, bulb.y - top - spread * 0.86, spread * 2, spread * 2);
    }
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "destination-in";
    pen.drawImage(canopy, 0, 0, w, h);
    pen.globalCompositeOperation = "source-over";
    context.save();
    context.globalCompositeOperation = "overlay";
    context.drawImage(lightMap, left, top, lightMap.width * 2, lightMap.height * 2);
    context.globalCompositeOperation = "screen";
    context.globalAlpha = 0.2;
    context.drawImage(lightMap, left, top, lightMap.width * 2, lightMap.height * 2);
    for (const bulb of bulbs) {
      if (!bulb.power) continue;
      const glow = bulb.size * 12;
      context.globalAlpha = bulb.power * 0.37;
      context.drawImage(halos[bulb.color], bulb.x - glow, bulb.y - glow, glow * 2, glow * 2);
    }
    context.restore();
  }

  function drawGarland(rotation, lighting) {
    context.lineWidth = 1.4 * scale;
    context.strokeStyle = "#ffda8699";
    const brightness = ramp(0, 0.15, lighting);
    const lines = wireOpacity.map(() => []);
    let previous = garlandPoint(0, rotation);
    for (let step = 1; step <= Math.floor(lighting * 260); step++) {
      const point = garlandPoint(step / 260, rotation);
      const front = ramp(-0.49, 0.28, (point.depth + previous.depth) / 2);
      if (front > 0) {
        const layer = Math.min(wireOpacity.length - 1, Math.floor(front * wireOpacity.length));
        lines[layer].push(previous.x, previous.y, point.x, point.y);
      }
      previous = point;
    }
    for (let layer = 0; layer < lines.length; layer++) {
      const segments = lines[layer];
      if (!segments.length) continue;
      context.globalAlpha = brightness * wireOpacity[layer];
      context.beginPath();
      for (let index = 0; index < segments.length; index += 4) {
        context.moveTo(segments[index], segments[index + 1]);
        context.lineTo(segments[index + 2], segments[index + 3]);
      }
      context.stroke();
    }
    context.globalAlpha = 1;

    for (const bulb of bulbs) {
      if (!bulb.power) continue;
      drawLight(bulb.x, bulb.y, bulb.size, bulb.color, bulb.power);
      if (bulb.glint) drawSparkle(bulb.x, bulb.y, bulb.size * 3.6, 0, bulb.glint * bulb.power);
    }
  }

  function drawSparkle(x, y, radius, color, alpha) {
    const inset = radius * 0.22;
    context.globalAlpha = alpha;
    context.fillStyle = lightColors[color][1];
    context.beginPath();
    context.moveTo(x, y - radius);
    context.quadraticCurveTo(x + inset, y - inset, x + radius * 0.68, y);
    context.quadraticCurveTo(x + inset, y + inset, x, y + radius);
    context.quadraticCurveTo(x - inset, y + inset, x - radius * 0.68, y);
    context.quadraticCurveTo(x - inset, y - inset, x, y - radius);
    context.fill();
    context.globalAlpha = 1;
  }

  function drawGlint(x, y, size, color, alpha) {
    drawLight(x, y, size, color, alpha);
    drawSparkle(x, y, size * 3.6, color, alpha);
  }

  function drawMeteor(t, startX, startY, dx, dy, size, cool) {
    if (t <= 0 || t >= 1.4 || dx < 12) return;
    const x = startX - dx * t;
    const y = startY + dy * t;
    const alpha = ramp(0, 0.23, t) * (1 - ramp(0.62, 1, t));
    if (alpha > 0) {
      const tail = Math.min(0.64, t);
      const tailX = x + dx * tail;
      const tailY = y - dy * tail;
      const streak = context.createLinearGradient(tailX, tailY, x, y);
      streak.addColorStop(0, cool ? "#9de7ff00" : "#ff99c300");
      streak.addColorStop(0.52, cool ? "#95e7fa77" : "#ff97b788");
      streak.addColorStop(0.88, cool ? "#b4f3ff" : "#ffdb9d");
      streak.addColorStop(1, "#fffcef");
      context.save();
      context.fillStyle = streak;
      const normal = size / Math.hypot(dx, dy);
      // A wide wash under a fine tapered core keeps the trail soft on dark skies.
      for (const spread of [5, 2, 0.65]) {
        context.globalAlpha = alpha * (spread === 5 ? 0.065 : spread === 2 ? 0.18 : 0.92);
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(x - dy * normal * spread, y - dx * normal * spread);
        context.lineTo(x + dy * normal * spread, y + dx * normal * spread);
        context.fill();
      }
      context.restore();
      drawLight(x, y, size * 2.1, cool ? 2 : 3, alpha * 0.45);
      drawGlint(x, y, size, cool ? 2 : 0, alpha);
    }

    // Sparks stay where they broke away and fade after the head has passed.
    const count = cool ? 15 : 30;
    for (let i = 1; i < count; i++) {
      const release = i / count;
      const age = t - release;
      if (age <= 0 || age >= 0.46) continue;
      const glow = Math.sin(Math.PI * release) * (1 - ramp(0.02, 0.46, age));
      const drift = size * (age * 13 + 0.55);
      const px = startX - dx * release + Math.sin(i * 19.3) * drift;
      const py = startY + dy * release + Math.cos(i * 13.9) * drift;
      const color = cool ? 2 : i % 3 ? 0 : 3;
      if (i % 7 === 0) drawGlint(px, py, size * 0.48, color, glow);
      else drawLight(px, py, size * (0.18 + 0.07 * (i % 4)), color, glow * 0.85);
    }
  }

  function drawMeteors(elapsed) {
    const phase = elapsed % 11.8;
    const single = phase >= 5.2;
    const age = single ? phase - 5.2 : phase;
    if (age > 2.8) return;
    const variation = Math.sin(Math.floor(elapsed / 11.8) * 2.4);
    let x = width - 10;
    let y = skyTop + 6;
    let dx, dy;
    if (mobile && single) {
      x = width * 0.37;
      y = treeTop + treeHeight * (0.05 + variation * 0.045);
      dx = width * 0.34;
      dy = treeHeight * 0.31;
    } else if (!mobile && !single && textBounds.top - skyTop > 76) {
      x = width * (0.565 + variation * 0.035);
      dx = Math.min(width * 0.36, 570);
      dy = Math.min(textBounds.top - y - 14, dx * 0.35);
    } else {
      dx = mobile ? Math.min(width * 0.34, x - textBounds.right - 13) : width * 0.17;
      dy = Math.min(height * (0.22 + variation * 0.035), dx * 1.22);
      if (single) y += height * 0.09;
    }
    const size = Math.max(1.6, 2.55 * scale);
    if (single) {
      drawMeteor(age / 1.35, x, y, dx, dy, size * 0.78, true);
    } else {
      drawMeteor(age / 1.85, x, y, dx, dy, size, false);
      drawMeteor((age - 0.42) / 1.28, x - dx * 0.33, y, dx * 0.61, dy * 0.61, size * 0.62, true);
    }
  }

  function starBurst(point, age, radius) {
    if (age < 0 || age >= 0.9) return;
    const spread = 1 - (1 - age / 0.9) ** 3;
    const alpha = 1 - ramp(0.08, 0.9, age);
    drawGlint(point.x, point.y, 10 * scale, 0, 1 - ramp(0, 0.45, age));
    for (let i = 0; i < 24; i++) {
      const angle = turn * i / 24;
      const length = radius * (0.52 + 0.48 * Math.cos(i * 5.7) ** 2) * spread;
      drawGlint(point.x + length * Math.cos(angle), point.y + length * Math.sin(angle),
        (i % 3 ? 1.15 : 2.1) * scale, i % 2 ? 2 : 0, alpha);
    }
  }

  function drawShower(age) {
    const elapsed = age - launchEnd;
    if (elapsed < 0 || age >= meteorReturn) return;
    // Stagger two depths of streaks. Most of the shower passes between the
    // opening flash and the single, much brighter meteor returning to the tree.
    const count = mobile ? 33 : 42;
    for (let i = 0; i < count; i++) {
      const delay = i / count * 3.15;
      const near = i % 3 === 0;
      const t = (elapsed - delay) / (near ? 1.12 : 0.85);
      if (t <= 0 || t >= 1.4) continue;
      const u = (i * 0.75488 + 0.36) % 1;
      const v = (i * 0.41421 + 0.18) % 1;
      let dx = Math.min(width * (near ? 0.46 : 0.29), height * (near ? 0.66 : 0.39));
      let x = width * (0.05 + u * 0.9);
      let y = skyTop + height * v * 0.46;
      // Aim the bright middle of each pass at open sky, clear of the greeting.
      if (mobile) {
        if (i % 4 === 0) {
          dx = Math.min(dx, width * 0.34);
          x = width * (0.81 + u * 0.13);
          y = skyTop + (treeTop - skyTop) * (0.28 + v * 0.59);
        } else {
          x = width * ((i % 2 ? 0.075 : 0.69) + u * 0.225);
          y = treeTop + treeHeight * (0.04 + v * 0.45);
        }
      } else if (x < textBounds.right + dx * 0.3) {
        y = skyTop + (textBounds.top - skyTop) * (0.16 + v * 0.52);
      }
      const dy = dx * (mobile ? 1.07 : 0.52) * (1 + 0.13 * Math.sin(i * 3.7));
      drawMeteor(t, x + dx * 0.46, y - dy * 0.46, dx, dy, (near ? 3.55 : 2.15) * scale, i % 3 === 1);
    }
  }

  function drawTreeStar(time, amount) {
    const radius = 23 * scale;
    if (showerStart === null) {
      drawStar(centerX, starY(), radius, time, amount, winterStar);
      return;
    }
    const age = time - showerStart / 1000;
    const launch = ramp(0, launchEnd, age);
    if (age < launchEnd + 0.35) {
      drawComet(launchTrail, age < launchEnd ? launch : 1 + (age - launchEnd), 0.35, 0, 3.5);
      if (age < launchEnd) {
        const point = trailPoint(launchTrail, launch);
        drawStar(point.x, point.y, radius * (1 - launch * 0.46), time, 1, winterStar);
      }
    }
    starBurst(launchTrail[launchTrail.length - 1], age - launchEnd, 78 * scale);
    if (age < meteorReturn) return;

    const t = (age - meteorReturn) / (touchdown - meteorReturn);
    drawComet(returnTrail, t, 0.48, 2, 6.2);
    if (age < touchdown) return;
    const landed = age - touchdown;
    const size = ramp(0, 0.28, landed) * (1.2 - 0.2 * ramp(0.28, 0.68, landed));
    drawStar(centerX, starY(), radius * size, time, 1, !winterStar);
    starBurst(returnTrail[returnTrail.length - 1], landed, 56 * scale);
    if (landed >= 0.9) {
      winterStar = !winterStar;
      showerStart = null;
    }
  }

  function drawNightSky(time, lighting) {
    const amount = ramp(0, 0.55, lighting);
    if (!amount) return;
    const count = mobile ? 42 : skyStars.length;
    for (let index = 0; index < count; index++) {
      const star = skyStars[index];
      const x = star.x * width;
      const y = skyTop + star.y * (height * 0.74 - skyTop);
      if (x < textBounds.right + 10 && y > textBounds.top - 10 && y < textBounds.bottom + 10) continue;
      const twinkle = 0.47 + Math.sin(time * 1.14 + star.phase) * 0.32;
      const alpha = amount * twinkle * (1 - star.y * 0.55);
      const size = star.size * scale;
      if (index % 8 === 0) drawGlint(x, y, size + 0.6, 0, alpha);
      else drawLight(x, y, size, index % 3 === 0 ? 3 : 0, alpha);
    }
    if (reducedMotion.matches) return;
    if (showerStart !== null) {
      drawShower(time - showerStart / 1000);
      return;
    }
    // Keep the sky quiet during the sleigh flight and farewell heart.
    const elapsed = departureStart === null ? time - flightStart / 1000 - 6.6 : time - departureStart / 1000 - farewellEnd;
    if (elapsed >= 0) drawMeteors(elapsed);
  }

  function positionCabin() {
    const size = Math.max(0.54, Math.min(width / (mobile ? 600 : 990), height / 595, 1.3));
    // Keep the roof and tap area clear of the sleigh on small screens.
    const hillside = mobile || textBounds.bottom > height * 0.82 - 50 * size;
    cabin.size = size;
    cabin.x = width - Math.max(30, 60 * size);
    cabin.y = hillside ? Math.min(height * 0.69, landingY - sleighWidth * 0.225) : height * 0.822;
    cabinButton.style.left = cabin.x + "px";
    cabinButton.style.top = cabin.y - 19 * size + "px";
    cabinButton.style.width = 72 * size + "px";
    cabinButton.style.height = 46 * size + "px";
  }

  function resetCabin() {
    showerStart = null;
    winterStar = false;
    cabin.lit = false;
    cabin.warmth = 0;
    cabinButton.hidden = true;
    cabinButton.setAttribute("aria-pressed", "false");
  }

  cabinButton.addEventListener("click", () => {
    cabin.lit = !cabin.lit;
    cabinButton.setAttribute("aria-pressed", String(cabin.lit));
    cabin.lastFrame = performance.now() / 1000;
    if (cabin.lit) cabin.litAt = cabin.lastFrame;
    if (reducedMotion.matches) winterStar = !winterStar;
    else if (showerStart === null) showerStart = performance.now();
    requestPaint();
  });

  function drawCabin(time, lighting) {
    const appear = ramp(0.36, 0.94, lighting);
    if (!appear) return;
    const { x, y, size } = cabin;
    const elapsed = Math.max(0, time - cabin.lastFrame);
    cabin.lastFrame = time;
    const response = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed * 4);
    cabin.warmth += (Number(cabin.lit) - cabin.warmth) * response;

    context.save();
    context.translate(x, y);
    context.scale(size, size);
    context.globalAlpha = appear;
    const depth = Math.max(30, (height * 0.85 - y) / size);
    const driftShade = context.createLinearGradient(0, -5, 0, depth);
    driftShade.addColorStop(0, "#93b3a4a6");
    driftShade.addColorStop(0.27, "#34584c91");
    driftShade.addColorStop(1, "#284d4100");
    context.fillStyle = driftShade;
    context.beginPath();
    context.moveTo(-90 - depth, depth);
    context.bezierCurveTo(-52, -4, -27, -2, 4, -3);
    context.bezierCurveTo(40, -4, 63, 11, 92, 30);
    context.lineTo(92, depth);
    context.fill();
    context.fillStyle = "#1d2d2a";
    context.fillRect(0, -17, 27, 17);
    context.fillStyle = "#413a32";
    context.fill(cabin.gable);
    context.fillStyle = "#49665f";
    context.fill(cabin.roof);
    context.fillStyle = "#a6bfb4";
    context.fill(cabin.snow);
    context.fillStyle = "#35433f";
    context.fillRect(10, -41, 6, 14);
    context.fillStyle = "#c7d8ca";
    context.fillRect(9, -42, 8, 2);
    context.fillStyle = "#b9d6cc55";
    context.beginPath();
    context.ellipse(0, 0, 37, 2.2, 0, 0, turn);
    context.fill();

    const light = appear * cabin.warmth * (0.95 + 0.05 * Math.sin(time * 1.6));
    for (const windowX of [-17, 6, 17]) {
      context.globalAlpha = appear;
      context.fillStyle = "#708a83";
      context.fillRect(windowX, -14, 7, 8);
      context.globalAlpha = light;
      context.drawImage(halos[0], windowX - 19, -32, 45, 45);
      context.fillStyle = "#ffebad";
      context.fillRect(windowX, -14, 7, 8);
      context.globalAlpha = appear;
      context.fillStyle = "#392b22";
      context.fillRect(windowX + 3, -14, 1, 8);
    }
    if (light > 0.005) {
      context.globalAlpha = light;
      context.drawImage(halos[0], -48, -9, 96, 26);
      context.fillStyle = "#e4eee4";
      const plume = reducedMotion.matches ? 1 : clamp((time - cabin.litAt) / 3.8);
      for (let i = 0; i < 24; i++) {
        const age = (i / 24 + time / 3.8) % 1;
        if (age > plume) continue;
        const drift = age * (19 + 9 * Math.sin(8 * age - time * 1.35));
        context.globalAlpha = light * 0.115 * Math.sin((age + 0.08) * 2.9);
        context.beginPath();
        context.arc(13 + drift, -42 - 47 * age, 1.7 + 5 * age, 0, turn);
        context.fill();
      }
    }
    context.restore();
  }

  function scatterDust(event) {
    if (reducedMotion.matches || !event.isPrimary || event.target.closest("button, a")) return;
    const x = event.clientX;
    const y = event.clientY;
    const now = performance.now() / 1000;
    const previous = lastPointer;
    const connected = previous && previous.id === event.pointerId && now - previous.time < 0.1;
    const distance = connected ? Math.hypot(x - previous.x, y - previous.y) : 0;
    if (connected && distance < 5) return;
    const count = Math.min(6, 1 + Math.floor(distance / 6));
    for (let i = 0; i < count; i++) {
      const fraction = i / count;
      pointerDust.push({
        x: connected ? x + (previous.x - x) * fraction : x,
        y: connected ? y + (previous.y - y) * fraction : y,
        time: now,
        speedX: (random() - 0.5) * 42,
        speedY: 9 + random() * 28,
        size: 0.85 + random() * 1.35,
        color: random() < 0.45 ? 3 : 0,
      });
    }
    if (pointerDust.length > 54) pointerDust.splice(0, pointerDust.length - 54);
    lastPointer = { x, y, time: now, id: event.pointerId };
  }

  function drawDust(particle, x, y, age, brightness = 1) {
    const opacity = 1 - ramp(0.04, 0.82, age);
    x += particle.speedX * age;
    y -= particle.speedY * age;
    const size = particle.size * (0.55 + opacity * 0.45);
    if (particle.size > 1.92) drawGlint(x, y, size, particle.color, opacity * brightness);
    else drawLight(x, y, size, particle.color, opacity * brightness);
  }

  function drawPointerDust(time) {
    while (pointerDust.length && time - pointerDust[0].time > 0.82) pointerDust.shift();
    for (const particle of pointerDust) {
      const age = Math.max(0, time - particle.time);
      drawDust(particle, particle.x, particle.y, age);
    }
  }

  // Release by angle travelled, so a slow drag and a quick flick leave different trails.
  function drawSpinDust(time, delta) {
    while (spinDust.length && time - spinDust[0].time >= 1.55) spinDust.shift();
    dustCarry += Math.abs(delta) * 24;
    if (dustCarry >= 1) {
      const sources = bulbs.filter(bulb => bulb.power > 0.24 && bulb.position > 0.08);
      const count = Math.min(10, Math.floor(dustCarry));
      dustCarry %= 1;
      for (let i = 0; sources.length && i < count; i++) {
        const source = sources[Math.floor(random() * sources.length)];
        const outward = (source.x - centerX) / treeWidth;
        const tangent = -Math.sign(delta) * source.depth * (0.52 + random() * 0.74);
        spinDust.push({
          x: source.x, y: source.y, time,
          speedX: treeWidth * (tangent + outward * 0.6),
          lift: treeHeight * (0.08 + random() * 0.18),
          size: (0.85 + random() * 1.55) * scale,
          phase: random() * turn, color: random() < 0.14 ? 3 : 0,
        });
      }
      if (spinDust.length > 72) spinDust.splice(0, spinDust.length - 72);
    }
    for (const mote of spinDust) {
      const age = time - mote.time;
      const travel = (1 - Math.exp(-age * 2.3)) / 2.3;
      const x = mote.x + mote.speedX * travel + Math.sin(age * 4) * 5 * scale * Math.cos(mote.phase);
      const y = mote.y - mote.lift * travel + treeHeight * 0.039 * age * age;
      const fade = 1 - ramp(0.32, 1.55, age);
      const shimmer = 0.73 + 0.26 * Math.sin(mote.phase + age * 8);
      const size = mote.size * (0.62 + fade * 0.38);
      if (mote.phase < 1.45) drawGlint(x, y, size, mote.color, fade * shimmer);
      else drawLight(x, y, size, mote.color, fade * shimmer);
    }
  }

  // Sample paths on resize. The pen, glowing line and loose sparks share one
  // coordinate system, so none of them can jump ahead of the stroke.
  function sampleTrail(point) {
    return Array.from({ length: 161 }, (_, i) => point(i / 160));
  }

  function positionTrails() {
    const cx = width * (mobile ? 0.228 : 0.49);
    const cy = treeTop + treeHeight * (mobile ? 0.215 : 0.26);
    const r = Math.min(width * (mobile ? 0.128 : 0.068), treeHeight * 0.15);
    // Keep the spacing consistent on smaller hearts without reseeding the tree.
    const count = Math.min(farewellPool.length, Math.max(40, Math.round(r * 1.35)));
    farewellSparks = farewellPool.slice(0, count).map((spark, i) => ({
      ...spark, position: i / (count - 1),
    }));
    // One slightly tilted, hand-drawn loop from the tip through the notch and back.
    const loop = [
      [0.06, 0.94], [-0.26, 0.51], [-1.02, 0.16], [-1, -0.4],
      [-0.98, -1.05], [-0.32, -1.01], [-0.04, -0.5],
      [0.22, -1.14], [0.96, -1.13], [0.98, -0.47],
      [1, 0.04], [0.4, 0.5], [0.06, 0.94],
    ];
    heartTrail = sampleTrail(t => {
      const i = Math.min(3, Math.floor(t * 4));
      const [a, b, c, d] = loop.slice(i * 3, i * 3 + 4);
      return {
        x: cx + r * bezier(a[0], b[0], c[0], d[0], t * 4 - i),
        y: cy + r * bezier(a[1], b[1], c[1], d[1], t * 4 - i),
      };
    });
    const runner = t => {
      const pose = departurePose(t * heartStart * 1000 / departureDuration);
      return { x: pose.x + sleighWidth * pose.scale * 0.405, y: pose.y + sleighWidth * pose.scale * 0.1 };
    };
    const release = runner(0.61);
    const tip = heartTrail[0];
    // Carry the last downstroke into a sweep along the sleigh's outbound path.
    const away = departurePose(0.83);
    const sweepY = mobile ? tip.y + r * 0.36 : Math.max(tip.y + r, textBounds.bottom + 32);
    exitTrail = sampleTrail(t => ({
      x: bezier(tip.x, tip.x - r * 0.7, tip.x * 0.45, -24, t),
      y: bezier(tip.y, sweepY, sweepY, away.y, t),
    }));
    sleighTrail = sampleTrail(t => {
      if (t <= 0.61) return runner(t);
      const u = (t - 0.61) / 0.39;
      return {
        x: bezier(release.x, release.x - width * 0.12, tip.x + r * 0.98, tip.x, u),
        y: bezier(release.y, release.y - height * 0.065, tip.y + r * 1.18, tip.y, u),
      };
    });

    const y = starY();
    const arc = mobile ? width * 0.36 : -Math.min(width * 0.23, 360);
    const burstY = mobile ? Math.max(skyTop + 12, y * 0.52) : Math.max(skyTop + 10, y * 0.76);
    launchTrail = sampleTrail(t => ({
      x: bezier(centerX, centerX + arc * 0.12, centerX + arc * 0.86, centerX + arc, t),
      y: bezier(y, y - 65 * scale, y + 103 * scale, burstY, t),
    }));
    const reach = Math.min(width - centerX + 35, height * 0.7);
    returnTrail = sampleTrail(t => ({
      x: centerX + reach * (1 - t),
      y: bezier(mobile ? skyTop * 0.8 : -10, y * 0.33, y * 0.5, y, t),
    }));
  }

  function trailPoint(path, t) {
    const position = clamp(t) * (path.length - 1);
    const i = Math.min(path.length - 2, Math.floor(position));
    const a = path[i], b = path[i + 1];
    return { x: a.x + (b.x - a.x) * (position - i), y: a.y + (b.y - a.y) * (position - i) };
  }

  function traceTrail(path, start, end, color, opacity, thickness) {
    if (end <= start || opacity <= 0) return;
    const a = trailPoint(path, start), b = trailPoint(path, end);
    context.save();
    context.beginPath();
    context.moveTo(a.x, a.y);
    for (let i = Math.floor(start * (path.length - 1)) + 1; i < end * (path.length - 1); i++) {
      context.lineTo(path[i].x, path[i].y);
    }
    context.lineTo(b.x, b.y);
    context.lineCap = context.lineJoin = "round";
    context.strokeStyle = color;
    for (const weight of [8, 3, 1]) {
      context.lineWidth = weight * thickness;
      context.globalAlpha = opacity * (weight === 8 ? 0.11 : weight === 3 ? 0.4 : 1);
      if (weight === 1) context.strokeStyle = "#fff8dc";
      context.stroke();
    }
    context.restore();
  }

  function drawComet(path, t, tail, color, size) {
    const end = clamp(t);
    const start = clamp(t - tail);
    const alpha = ramp(0, 0.12, t) * (1 - ramp(1, 1 + tail, t));
    if (!alpha) return;
    traceTrail(path, start, end, lightColors[color][0], 0.7 * alpha, 1.35 * scale);
    for (let i = 0; i < 24; i++) {
      const age = (i + (t * 75 % 1)) / 24;
      const p = t - age * tail;
      if (p < 0 || p > 1) continue;
      const point = trailPoint(path, p);
      const distance = age * 13 * scale;
      drawLight(point.x + distance * Math.sin(i * 2.4), point.y + distance * Math.cos(i * 9.5),
        (1.7 - age) * scale, i % 2 ? color : 0, alpha * (1 - age));
    }
    if (t <= 1) {
      const head = trailPoint(path, t);
      drawGlint(head.x, head.y, size * scale, color, alpha);
    }
  }

  function drawDustTrail(path, t, tail) {
    // Keep the particles anchored to their release points, even at low frame rates.
    for (const spark of farewellSparks) {
      const age = (t - spark.position) / tail;
      if (age < 0) break;
      if (age >= 1) continue;
      const p = trailPoint(path, spark.position);
      drawDust(spark, p.x, p.y, age * 0.82);
    }
    if (t <= 1) {
      const head = trailPoint(path, t);
      drawGlint(head.x, head.y, 2.6 * scale, 0, 1);
    }
  }

  function drawFarewell(time) {
    if (departureStart === null || reducedMotion.matches) return;
    const elapsed = time - departureStart / 1000;
    if (elapsed < 0 || elapsed >= farewellEnd) return;
    if (elapsed < heartStart + 0.82) drawDustTrail(sleighTrail, elapsed / heartStart, 0.82 / heartStart);
    if (elapsed < heartStart) return;
    const drawn = clamp((elapsed - heartStart) / (heartEnd - heartStart));
    const erased = clamp((elapsed - heartFade) / (heartGone - heartFade));
    for (const spark of farewellSparks) {
      if (spark.position > drawn) break;
      const release = heartFade + (heartGone - heartFade) * spark.position;
      const age = Math.max(0, elapsed - release);
      if (age >= 0.82) continue;
      const point = trailPoint(heartTrail, spark.position);
      const shimmer = 0.8 + 0.2 * Math.sin(time * 4 + spark.speedY);
      drawDust(spark, point.x + spark.x * scale, point.y + spark.y * scale, age, shimmer);
    }
    const head = trailPoint(heartTrail, drawn);
    drawGlint(head.x, head.y, 2.6 * scale, 0, 1 - ramp(heartEnd, heartEnd + 0.48, elapsed));
    if (elapsed >= heartGone) {
      drawDustTrail(exitTrail, (elapsed - heartGone) / exitDuration, exitTail);
    } else if (erased > 0) {
      const fade = trailPoint(heartTrail, erased);
      drawGlint(fade.x, fade.y, 2.7 * scale, 3, 0.9);
    }
  }

  function drawGarlandSparks(time, rotation, lighting) {
    for (const ribbon of sparkRibbons) {
      const travel = ribbon.phase + (time * ribbon.speed) % 1;
      const direction = Math.sign(ribbon.speed);
      for (let cluster = 0; cluster < ribbon.clusters; cluster++) {
        const head = (1 + cluster / ribbon.clusters + travel) % 1;
        const twinkle = 0.77 + Math.cos(time * 1.67 + cluster * 2.4) * 0.20;
        const color = ribbon.colors[cluster % ribbon.colors.length];
        const spacing = (0.0036 + (cluster % 3) * 0.0006) * direction;
        for (let tail = ribbon.tail - 1; tail >= 0; tail--) {
          const position = head - tail * spacing;
          const lit = ramp(0, 0.065, lighting - position);
          const ends = ramp(0.025, 0.09, position) * (1 - ramp(0.91, 0.98, position));
          if (lit * ends <= 0) continue;

          const drift = Math.sin(position * 14 + time * 0.64) * 0.12;
          const point = garlandPoint(position, rotation + ribbon.angle + drift, ribbon.radius);
          const front = ramp(-0.25, 0.50, point.depth);
          if (front <= 0) continue;

          const strength = 1 - tail / ribbon.tail;
          const radius = (0.54 + strength * 1.04) * scale;
          const alpha = lit * ends * front * twinkle * strength * ribbon.opacity;
          drawLight(point.x, point.y, radius, color, alpha);
          if (tail === 0 && cluster % 5 === 1) {
            drawSparkle(point.x, point.y, (3.15 + twinkle * 1.65) * scale, color, alpha);
          }
        }
      }
    }
  }

  function positionGifts() {
    const spacing = treeWidth * (mobile ? 0.96 : 1.22);
    const floor = height * (mobile ? 0.885 : 0.903);
    const greenGift = {
      x: centerX - spacing + 24 * scale, y: floor + 4 * scale, size: 18, color: "#496f56", ribbon: "#f1d7a0",
    };
    presents = [
      { x: centerX - spacing, y: floor, size: 25, color: "#893d37", ribbon: "#e7ba70" },
      greenGift,
      { x: centerX + spacing, y: floor + 4 * scale, size: 22, color: "#c09151", ribbon: "#fff0ba" },
    ];
    giftHotspot.style.left = greenGift.x + "px";
    giftHotspot.style.top = greenGift.y - greenGift.size * scale * 0.73 / 2 + "px";
  }

  function drawGifts(progress) {
    const appear = ramp(0.87, 1, progress);
    if (appear <= 0) return;
    const pen = snowContext;
    pen.save();
    pen.globalAlpha = appear;
    for (const gift of presents) {
      const size = gift.size * scale;
      const x = gift.x - size / 2;
      const y = gift.y - size * 0.73;
      pen.fillStyle = "#020b096b";
      pen.fillRect(x - 3, gift.y - 1, size + 6, 4);
      pen.fillStyle = gift.color;
      pen.fillRect(x, y, size, size * 0.73);
      pen.fillRect(x - 1.5, y - 1, size + 3, size * 0.19);
      pen.fillStyle = gift.ribbon;
      pen.fillRect(gift.x - size * 0.075, y - 1, size * 0.15, size * 0.75);
      pen.strokeStyle = gift.ribbon;
      pen.lineWidth = 1.7 * scale;
      pen.beginPath();
      pen.moveTo(gift.x, y);
      pen.bezierCurveTo(gift.x - size * 0.6, y - size * 0.54, gift.x - size * 0.51, y + size * 0.09, gift.x, y);
      pen.bezierCurveTo(gift.x + size * 0.54, y - size * 0.54, gift.x + size * 0.57, y + size * 0.08, gift.x, y);
      pen.stroke();
    }
    pen.restore();
  }

  function leaveTrack(event) {
    const x = event.clientX;
    const y = event.clientY;
    const now = performance.now() / 1000;
    if (y < height * snowLine) {
      gesture.stroke = null;
      return;
    }
    let stroke = gesture.stroke;
    if (!stroke || now - stroke.time > 4 || stroke.count >= 600) {
      stroke = { path: new Path2D(), grains: [], count: 0, x, y };
      stroke.path.moveTo(x, y);
      stroke.path.lineTo(x + 0.01, y);
      gesture.stroke = stroke;
      snowTracks.push(stroke);
      if (snowTracks.length > 48) snowTracks.shift();
    } else {
      if (Math.hypot(x - stroke.x, y - stroke.y) < 1.5) return;
      stroke.path.quadraticCurveTo(stroke.x, stroke.y, (stroke.x + x) / 2, (stroke.y + y) / 2);
    }
    stroke.time = now;
    stroke.x = x;
    stroke.y = y;
    if (stroke.count++ % 2 === 0) {
      const angle = random() * turn;
      stroke.grains.push({ x, y, angle, delay: random() });
    }
    requestPaint();
  }

  function drawTracks(now) {
    while (snowTracks.length && now - snowTracks[0].time > 8) snowTracks.shift();
    if (!snowTracks.length) return;
    context.save();
    context.lineCap = context.lineJoin = "round";
    for (const stroke of snowTracks) {
      const age = now - stroke.time;
      const strength = 1 - ramp(3.5, 8, age);
      const thickness = (4.5 + scale * 3) * (0.48 + strength * 0.52);
      context.globalAlpha = strength;
      context.lineWidth = thickness;
      context.strokeStyle = "#d6f4e9ce";
      context.stroke(stroke.path);
      context.translate(0, -1);
      context.lineWidth = thickness * 0.68;
      context.strokeStyle = "#163c40";
      context.stroke(stroke.path);
      context.translate(0, 1);
      context.fillStyle = "#edf8e8";
      for (const grain of stroke.grains) {
        const fill = ramp(2.6, 5.4, age - grain.delay * 1.6);
        const offset = 5 - 4 * fill;
        const size = 1.2 + fill * 1.8;
        context.fillRect(grain.x + Math.cos(grain.angle) * offset - size / 2,
          grain.y + Math.sin(grain.angle) * offset - size / 2, size, size);
      }
    }
    context.restore();
  }

  function drawForeground(time, snow, progress) {
    snowContext.clearRect(0, 0, width, height);
    drawGifts(progress);
    snowContext.fillStyle = "#f2f6e4";
    const amount = Math.floor(23 + snow * 77);
    for (let index = 0; index < amount; index++) {
      const flake = flakes[index];
      const x = flake.x * (width + 52) - 26 + Math.sin(time * 0.6 + flake.drift) * 17;
      const y = ((flake.y + time * flake.speed) % 1) * height;
      const radius = flake.size * (0.67 + snow * 0.26);
      snowContext.globalAlpha = 0.16 + flake.size * 0.17 + snow * 0.15;
      snowContext.beginPath();
      snowContext.arc(x, y, radius, 0, turn);
      snowContext.fill();
    }
    snowContext.globalAlpha = 1;
  }

  let idleScenePainted = false;
  function drawScene(progress, time, rotationDelta) {
    // Before the first swipe only snow and pointer trails can move.
    const idle = progress === 0 && !pointerDust.length && !snowTracks.length;
    if (idle && idleScenePainted && lastRotation !== null) {
      drawForeground(time, 0, progress);
      return;
    }
    idleScenePainted = idle;
    const lighting = clamp((progress - lightingStart) / (lightingEnd - lightingStart));
    const snow = ramp(0.1, 0.92, lighting);
    const rotation = 0.25 + (reducedMotion.matches ? 0 : 0.36 * lighting) + yaw;
    if (lighting > 0) updateBulbs(time, rotation, lighting);
    context.clearRect(0, 0, width, height);
    drawNightSky(time, lighting);
    drawCabin(time, lighting);
    drawGround(lighting);
    drawTracks(performance.now() / 1000);
    const moving = !reducedMotion.matches && ((lighting > 0 && lighting < 1) || yaw !== targetYaw);
    drawFir(rotation, moving);
    if (lighting > 0) {
      lightBranches();
      drawGarland(rotation, lighting);
      drawDecorations(rotation, lighting);
      drawGarlandSparks(time, rotation, lighting);
      if (canRotate && !reducedMotion.matches) drawSpinDust(time, rotationDelta);
    }
    if (progress > starArrival) {
      drawTreeStar(time, ramp(starArrival, starArrival + 0.09, progress));
    }
    drawMagic(progress, rotation);
    drawFarewell(time);
    if (!reducedMotion.matches) drawPointerDust(time);
    drawForeground(time, snow, progress);
  }

  function updateFlight(flightProgress, timestamp) {
    const leaving = departureStart !== null;
    const departure = leaving ? (reducedMotion.matches ? 1 : clamp((timestamp - departureStart) / departureDuration)) : 0;
    if (flightProgress === lastProgress && departure === lastDeparture) return;
    lastProgress = flightProgress;
    lastDeparture = departure;
    const sleighVisible = flightProgress >= sleighStart && departure < 1;
    const arrived = flightProgress >= 1;
    canRotate = arrived;
    sleigh.toggleAttribute("hidden", !sleighVisible);
    ornament.toggleAttribute("hidden", !arrived || leaving);
    giftHotspot.toggleAttribute("hidden", !arrived);
    cabinButton.toggleAttribute("hidden", !arrived);
    track.classList.toggle("can-rotate", arrived);
    sleigh.classList.toggle("is-flying", sleighVisible && (!arrived || leaving));

    if (sleighVisible) {
      const pose = leaving ? departurePose(departure) : flightPose(clamp((flightProgress - sleighStart) / (1 - sleighStart)));
      sleigh.style.opacity = pose.opacity;
      sleigh.style.transform = "translate3d(calc(" + pose.x + "px - 50%), calc(" + pose.y
        + "px - 50%), 0) rotate(" + pose.bank + "deg) scale(" + pose.scale + ")";
    }

    progressFill.style.transform = "scaleX(" + flightProgress + ")";
  }

  function animate(timestamp) {
    frame = 0;
    if (flightStart !== null && reducedMotion.matches) {
      flightStart = Math.min(flightStart, timestamp - sceneDuration);
    }
    const progress = flightStart === null ? 0 : clamp((timestamp - flightStart) / sceneDuration);
    updateFlight(progress, timestamp);
    const turning = Math.abs(targetYaw - yaw) > 0.002;
    const elapsed = timestamp - lastFrame;
    // Carry fractional refresh intervals forward on high-refresh displays.
    if (timestamp >= nextFrame - 1 || reducedMotion.matches) {
      if (reducedMotion.matches || timestamp - nextFrame > frameInterval) nextFrame = timestamp;
      nextFrame += frameInterval;
      const response = reducedMotion.matches || !turning ? 1 : 1 - Math.exp(-Math.min(elapsed, 55) / 68);
      const delta = (targetYaw - yaw) * response;
      yaw = turning && !reducedMotion.matches ? yaw + delta : targetYaw;
      const pulse = reducedMotion.matches ? 0 : (window.getMusicPulse?.() || 0);
      musicPulse += (pulse - musicPulse) * (1 - Math.exp(-elapsed / 95));
      drawScene(progress, reducedMotion.matches ? 0 : timestamp / 1000, delta);
      lastFrame = timestamp;
    }
    if (!reducedMotion.matches) requestPaint();
    else if (snowTracks.length) scheduleSnowFade();
  }

  let fadeTimer;
  function scheduleSnowFade() {
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(requestPaint, 200);
  }

  function requestPaint() {
    if (visible && pausedAt === null && width && !frame) frame = requestAnimationFrame(animate);
  }

  // Stop repainting the blurred background while a letter or gift is open.
  // Resume the flight at the same point, even after switching tabs.
  function updatePlayback() {
    const paused = document.hidden || document.querySelector("dialog[open]");
    if (paused && pausedAt === null) {
      pausedAt = performance.now();
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!paused && pausedAt !== null) {
      const duration = performance.now() - pausedAt;
      if (flightStart !== null) flightStart += duration;
      if (departureStart !== null) departureStart += duration;
      if (showerStart !== null) showerStart += duration;
      pausedAt = null;
      updateSize();
      requestPaint();
    }
  }

  const dialogs = new MutationObserver(updatePlayback);
  for (const dialog of document.querySelectorAll("dialog")) {
    dialogs.observe(dialog, { attributeFilter: ["open"] });
  }
  document.addEventListener("visibilitychange", updatePlayback);
  updatePlayback();

  function startScene() {
    if (flightStart !== null) return;
    flightStart = performance.now();
    requestPaint();
  }

  ornament.addEventListener("greeting-read", () => {
    departureStart = pausedAt ?? performance.now();
    requestPaint();
  });

  document.querySelector("#scroll-cue").addEventListener("click", () => {
    flightStart = null;
    departureStart = null;
    gesture = null;
    snowTracks.length = 0;
    pointerDust.length = 0;
    spinDust.length = 0;
    dustCarry = 0;
    lastPointer = null;
    track.classList.remove("is-rotating");
    yaw = targetYaw = 0;
    resetCabin();
    requestPaint();
  });

  function rotateTree(horizontal, vertical) {
    const distance = Math.abs(horizontal) >= Math.abs(vertical) ? horizontal : vertical;
    targetYaw += distance * 0.0105;
    requestPaint();
  }

  track.addEventListener("wheel", (event) => {
    if (event.ctrlKey) return;
    if (canRotate) {
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
      rotateTree(event.deltaX * unit, event.deltaY * unit);
    } else if (event.deltaY > 0) {
      startScene();
    }
  }, { passive: true });

  track.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest("button, a")) return;
    if (!canRotate && event.pointerType !== "touch") return;
    // Choose one gesture at touchdown. Crossing the snow line never spins the tree mid-stroke.
    const writing = canRotate && event.clientY >= height * snowLine;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, writing, rotating: canRotate && !writing };
    track.setPointerCapture(event.pointerId);
    if (writing) leaveTrack(event);
    if (gesture.rotating) track.classList.add("is-rotating");
  });
  track.addEventListener("pointermove", (event) => {
    if (gesture?.id === event.pointerId && gesture.writing) {
      leaveTrack(event);
      return;
    }
    scatterDust(event);
    if (gesture?.id !== event.pointerId || !gesture.rotating) return;
    rotateTree(event.clientX - gesture.x, event.clientY - gesture.y);
    gesture.x = event.clientX;
    gesture.y = event.clientY;
  });
  track.addEventListener("pointerup", (event) => {
    if (gesture?.id !== event.pointerId) return;
    if (gesture.writing) gesture.stroke?.path.lineTo(gesture.stroke.x, gesture.stroke.y);
    else if (!gesture.rotating && gesture.y - event.clientY >= 24) startScene();
    gesture = null;
    track.classList.remove("is-rotating");
  });
  track.addEventListener("lostpointercapture", (event) => {
    if (gesture?.id !== event.pointerId) return;
    gesture = null;
    track.classList.remove("is-rotating");
  });

  const arrowDeltas = {
    ArrowLeft: [-30, 0],
    ArrowRight: [30, 0],
    ArrowUp: [0, -35],
    ArrowDown: [0, 35],
  };
  document.addEventListener("keydown", (event) => {
    if (document.querySelector("dialog[open]")) return;
    const delta = arrowDeltas[event.key];
    if (canRotate && delta) {
      event.preventDefault();
      rotateTree(...delta);
      return;
    }
    if (!["ArrowDown", "PageDown", " "].includes(event.key)) return;
    if (event.key === " " && event.target.closest("a, button")) return;
    event.preventDefault();
    startScene();
  });

  new ResizeObserver(updateSize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestPaint();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }).observe(canvas);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && showerStart !== null) {
      winterStar = !winterStar;
      showerStart = null;
    }
    requestPaint();
  });
  updateSize();
})();
