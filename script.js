const robot = require('robotjs');

(async () => {
  const idleModule = await import('node-desktop-idle-v2');
  const { desktopIdle } = idleModule;

  const getIdleTime = desktopIdle.getIdleTime;

  const interval = 30000; // run every 30 seconds
  const radius = 5;
  let angle = 0;

  setInterval(() => {
    const idleTime = getIdleTime();

    if (idleTime >= 20) {  // only move if idle for at least 20 seconds
      const center = robot.getMousePos();
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y + Math.sin(angle) * radius;

      robot.moveMouseSmooth(x, y);
      angle += Math.PI / 4;

      //console.log(`🟢 System idle (${idleTime}s) — automation resumed.`);
    } else {
      //console.log(`🛑 User active (${idleTime}s idle) — skipping.`);
    }
  }, interval);
})();
