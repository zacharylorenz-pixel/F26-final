// osc.js
// Receives the faders from ChucK (through bridge.js) and treats each emotion
// fader as an ON/OFF switch:  127 = ON,  anything less than 127 = OFF.
// When a fader turns ON, the sketch switches to that fader's color set.
// (Wrapped in a function so it adds only one name to the page: window.setupOSC)

(function () {
  const PORT = 8080; // must match the wsServer port in bridge.js

  // fader CC number -> color set name used in sketch.js
  const faderToSet = {
    19: 's',     // sad     (blues + grey)
    23: 'a',     // anger   (reds)
    27: 'space', // happy   (yellows + oranges)
    31: 'f',     // fear    (purples + black)
  };

  const isOn = {}; // remembers which faders are currently ON

  window.setupOSC = function (onSwitchOn) {
    if (!window.OSC) {
      console.error('osc-js did not load (check the script tag in index.html)');
      return;
    }

    const osc = new window.OSC({
      plugin: new window.OSC.WebsocketClientPlugin({ host: '127.0.0.1', port: PORT }),
    });

    // ChucK sends: /fader  <CC number>  <value 0.0 to 1.0>
    osc.on('/fader', msg => {
      if (!msg.args || msg.args.length < 2) return;
      const cc = Number(msg.args[0]);
      if (!(cc in faderToSet)) return;               // ignore master (62), sfx volume (49), etc.

      const nowOn = Math.round(Number(msg.args[1]) * 127) === 127; // back to 0..127
      if (nowOn && !isOn[cc]) onSwitchOn(faderToSet[cc]);          // just turned ON
      isOn[cc] = nowOn;
    });

    // if bridge.js isn't running yet (or stops), keep retrying every 2 seconds
    let retry = null;
    osc.on('close', () => {
      if (retry) return;
      retry = setTimeout(() => { retry = null; osc.open(); }, 2000);
    });

    osc.open();
  };
})();
