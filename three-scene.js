(() => {
  const canvas = document.querySelector("#particle-scene");
  const context = canvas.getContext("2d");
  if (!context) return;

  const TAU = Math.PI * 2;
  const particleCount = 970;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0 };
  const rotation = { x: 0, y: 0 };
  const particleColors = ["#8c8350", "#b8a864", "#ded08c", "#f5e5a8"];
  const points = Array.from({ length: particleCount }, (_, index) => {
    const y = 1 - (2 * (index + .5)) / particleCount;
    const ring = Math.sqrt(1 - y * y);
    const angle = goldenAngle * index;
    const circle = index * .223;
    const inner = index * goldenAngle;
    const radius = .73 + Math.cos(inner) * .29;
    const twist = .27 * Math.sin(y * 12);
    return {
      sphere: [Math.cos(angle) * ring, y, Math.sin(angle) * ring],
      torus: [Math.cos(circle) * radius, Math.sin(inner) * .29, Math.sin(circle) * radius],
      ribbon: [Math.cos(angle) * (.6 + twist), y * 1.08, Math.sin(angle) * (.6 + twist)],
      tint: index % particleColors.length,
      flicker: index * .93,
    };
  });
  const stars = Array.from({ length: 112 }, (_, index) => [
    ((index + 1) * .61803398875) % 1,
    ((index + 1) * .75487766625) % 1,
  ]);
  const hero = canvas.parentElement;
  const shapes = ["sphere", "torus", "ribbon"];
  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = true;
  let elapsed = 0;
  let lastTime = 0;

  function draw(time) {
    if (!width || !height) return;
    const compact = width < 720;
    const centerX = width * (compact ? .57 : .62);
    const centerY = height * .51;
    const radius = Math.min(width * (compact ? .37 : .30), height * .365, 330);
    const phase = time / 7600;
    const shapeIndex = Math.floor(phase) % shapes.length;
    const blend = Math.max(0, (phase % 1 - .57) / .43);
    const mix = blend * blend * (3 - 2 * blend);
    const shapeA = shapes[shapeIndex];
    const shapeB = shapes[(shapeIndex + 1) % shapes.length];
    const azimuth = time / 9300 + rotation.x;
    const incline = .22 + rotation.y;
    const cosAz = Math.cos(azimuth);
    const sinAz = Math.sin(azimuth);
    const cosIn = Math.cos(incline);
    const sinIn = Math.sin(incline);

    context.clearRect(0, 0, width, height);
    context.fillStyle = "#baa981";
    for (const [x, y] of stars) {
      context.globalAlpha = .07 + (x % .15);
      context.fillRect(x * width, y * height, 1, 1);
    }

    for (const point of points) {
      const from = point[shapeA];
      const to = point[shapeB];
      const x = from[0] + (to[0] - from[0]) * mix;
      const y = from[1] + (to[1] - from[1]) * mix;
      const z = from[2] + (to[2] - from[2]) * mix;
      const horizontal = x * cosAz + z * sinAz;
      const depth = z * cosAz - x * sinAz;
      const vertical = y * cosIn - depth * sinIn;
      const cameraDepth = y * sinIn + depth * cosIn;
      const perspective = 3.7 / (3.7 - cameraDepth);
      const size = .65 + (cameraDepth + 1) * .47;
      context.fillStyle = particleColors[point.tint];
      context.globalAlpha = .30 + .24 * (cameraDepth + 1) + .10 * Math.sin(time / 800 + point.flicker);
      context.fillRect(centerX + horizontal * radius * perspective, centerY + vertical * radius * perspective, size, size);
    }
    context.globalAlpha = 1;
  }

  function animate(now) {
    if (lastTime) elapsed += Math.min(now - lastTime, 40);
    lastTime = now;
    rotation.x += (pointer.x - rotation.x) * .045;
    rotation.y += (pointer.y - rotation.y) * .045;
    draw(elapsed);
    frame = requestAnimationFrame(animate);
  }

  function syncAnimation() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (visible && !document.hidden && !motion.matches) {
      frame = requestAnimationFrame(animate);
    } else {
      draw(motion.matches ? 0 : elapsed);
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(motion.matches ? 0 : elapsed);
  }

  hero.addEventListener("pointermove", event => {
    if (motion.matches || event.pointerType === "touch") return;
    const bounds = hero.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width - .5) * .85;
    pointer.y = ((event.clientY - bounds.top) / bounds.height - .5) * .65;
  });
  hero.addEventListener("pointerleave", () => {
    pointer.x = 0;
    pointer.y = 0;
  });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncAnimation();
  }).observe(hero);
  motion.addEventListener("change", syncAnimation);
  document.addEventListener("visibilitychange", syncAnimation);
  resize();
  syncAnimation();
})();
