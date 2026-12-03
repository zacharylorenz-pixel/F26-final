class Walker {
  constructor(x, y, col) {
    this.x = x;
    this.y = y;
    this.col = col;
  }

  step() {
    this.x += random(-7, 7);
    this.y += random(-7, 7);
    this.x = constrain(this.x, 0, width);
    this.y = constrain(this.y, 0, height);
  }

  show() {
    noStroke();
    // layer a few soft blobs so the paint looks like it's bleeding
    for (let i = 0; i < 3; i++) {
      fill(red(this.col), green(this.col), blue(this.col), 18);
      circle(
        this.x + random(-4, 4),
        this.y + random(-4, 4),
        random(10, 26)
      );
    }

    // occasional splatter dot
    if (random() < 0.01) {
      fill(red(this.col), green(this.col), blue(this.col), 120);
      circle(this.x + random(-15, 15), this.y + random(-15, 15), random(2, 5));
    }
  }
}

let walkers = [];

// each set has 4 colors, one per walker
const colorSets = {
  space: [
    [225, 173, 1],   // mustard yellow
    [255, 140, 0],   // orange
    [255, 190, 120], // light orange
    [253, 245, 170], // pastel yellow
  ],
  s: [
    [173, 216, 230], // light blue
    [128, 128, 128], // grey
    [20, 40, 120],   // dark blue
    [0, 200, 255],   // neon blue
  ],
  a: [
    [220, 30, 30],   // red
    [128, 0, 32],    // maroon
    [138, 7, 7],     // blood red
    [255, 150, 150], // pastel red
  ],
  f: [
    [60, 20, 100],   // dark purple
    [200, 170, 235], // light purple
    [180, 50, 255],  // neon purple
    [0, 0, 0],       // black
  ],
};

function setColors(set) {
  for (let i = 0; i < walkers.length; i++) {
    let c = set[i];
    walkers[i].col = color(c[0], c[1], c[2]);
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  background(250, 245, 235); // warm paper color

  // all 4 walkers start in the middle
  for (let i = 0; i < 4; i++) {
    walkers.push(new Walker(width / 2, height / 2, color(0)));
  }

  setColors(colorSets.space); // start with the yellow/orange set

  // faders from ChucK (see osc.js): a fader reaching 127 switches to its color set
  // (in try/catch so a problem with OSC can never stop the painting)
  try {
    if (window.setupOSC) window.setupOSC(setName => setColors(colorSets[setName]));
  } catch (e) {
    console.error('OSC setup failed, sketch keeps running:', e);
  }
}

function draw() {
  for (let w of walkers) {
    for (let i = 0; i < 3; i++) {
      w.step();
      w.show();
    }
  }
}

function keyPressed() {
  if (key === 'p' || key === 'P') saveCanvas('watercolor-walkers', 'png'); // save image
  if (key === 'c' || key === 'C') background(250, 245, 235);               // clear canvas

  return false;
}
