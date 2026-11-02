const { execSync } = require('child_process');
const os = require('os');
const robot = require('robotjs');

function getIdleTime() {
  try {
    if (process.platform === 'darwin') {
      // macOS: HIDIdleTime in nanoseconds
      const output = execSync(
        `ioreg -c IOHIDSystem | awk '/HIDIdleTime/ {print $NF; exit}'`,
        { encoding: 'utf8' }
      );
      return Math.floor(parseInt(output.trim(), 10) / 1e9); // → seconds
    } else if (process.platform === 'win32') {
      // Windows: query via PowerShell + user32.dll
      const script = `
        Add-Type @"
        using System;
        using System.Runtime.InteropServices;
        public static class IdleTime {
          [DllImport("user32.dll")]
          static extern bool GetLastInputInfo(ref LASTINPUTINFO plii);
          struct LASTINPUTINFO { public uint cbSize; public uint dwTime; }
          public static uint GetIdleTime() {
            LASTINPUTINFO lii = new LASTINPUTINFO();
            lii.cbSize = (uint)System.Runtime.InteropServices.Marshal.SizeOf(lii);
            GetLastInputInfo(ref lii);
            return ((uint)Environment.TickCount - lii.dwTime) / 1000;
          }
        }
"@ -Name "WinIdle" -Namespace "Sys";
        [Sys.WinIdle]::GetIdleTime()
      `;
      const output = execSync(`powershell -command "${script}"`, { encoding: 'utf8' });
      return parseInt(output.trim(), 10);
    } else if (process.platform === 'linux') {
      // Linux: xprintidle → ms
      const output = execSync('xprintidle', { encoding: 'utf8' });
      return Math.floor(parseInt(output.trim(), 10) / 1000);
    } else {
      return 0; // unsupported OS
    }
  } catch (err) {
    return 0;
  }
}

const interval = 100000; // every 100 seconds
const radius = 5;
let angle = 0;

setInterval(() => {
  const idleTime = getIdleTime();

  if (idleTime >= 20) { // only move if idle for at least 20s
    const center = robot.getMousePos();
    const x = center.x + Math.cos(angle) * radius;
    const y = center.y + Math.sin(angle) * radius;

    robot.moveMouseSmooth(x, y);
    angle += Math.PI / 4;

    //console.log(`🟢 Idle ${idleTime}s — moved mouse.`);
  } else {
    //console.log(`🛑 Active (idle ${idleTime}s) — skipped.`);
  }
}, interval);
