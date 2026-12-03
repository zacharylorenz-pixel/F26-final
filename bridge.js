// bridge.js  (runs in Node, NOT in the browser)
// Receives OSC from ChucK over UDP (port 12000) and forwards it
// to the p5 sketch in the browser over a websocket (port 8080).
//
// Run:  npm install osc-js   (first time only)
//       node bridge.js

const OscJS = require('osc-js'); // named OscJS so it doesn't clash with the browser's global OSC

const DEBUG = false; // set to true to print every message arriving from ChucK

const bridge = new OscJS({
  plugin: new OscJS.BridgePlugin({
    udpServer: { host: '127.0.0.1', port: 12000 }, // ChucK sends here
    wsServer:  { host: '127.0.0.1', port: 8080 },  // browser connects here
  }),
});

if (DEBUG) {
  bridge.on('*', message => console.log(message.address, message.args));
}

bridge.on('open', () => console.log('Bridge running: UDP 12000 -> websocket 8080'));
bridge.on('error', err => console.log('Bridge error:', err));

bridge.open();
