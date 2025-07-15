const { spawn } = require('child_process');

function runScript() {
  const child = spawn('node', ['script.js'], { stdio: 'inherit' });

  child.on('exit', (code) => {
    console.log(`script.js exited with code ${code}, restarting in 2s...`);
    setTimeout(runScript, 2000);
  });
}

runScript();