let t = 0;
let mic, amp, fft;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  noStroke();

  userStartAudio();
  mic = new p5.AudioIn();
  mic.start(() => console.log("✅ mic permission OK"));

  amp = new p5.Amplitude().setInput(mic);
  fft = new p5.FFT(0.8, 1024);  // keep the object reference
  fft.setInput(mic);            // then connect the mic


  textFont("monospace", 12);
}

function draw() {
  background(0);
  rotateY(frameCount * 0.01);
  rotateX(frameCount * 0.005);
  fft.analyze();

  // ── raw energies ──
  const bass     = fft.getEnergy("bass");     // 20–250 Hz
  const lowMid   = fft.getEnergy("lowMid");   // 140–400 Hz
  const mid      = fft.getEnergy("mid");      // 250–2.6 kHz
  const highMid  = fft.getEnergy("highMid");  // 2.6–5.2 kHz
  const treble   = fft.getEnergy("treble");   // 5.2–20 kHz

  // ── map energies → motion factors ──
  const bassF    = map(bass,    0, 200, 0.3, 10.0);     // big, slow pulses
  const lowMidF  = map(lowMid,  0, 150, 0.3, 10.0);
  const midF     = map(mid,     0, 150, 0.3, 10);
  const highMidF = map(highMid, 0, 150, 0.3, 10.0);
  const trebleF  = map(treble,  0, 150, 0.3, 10);     // smaller, twitchy

  // ── draw 5 nested blobs ──
  drawBlob( 40,  80, bassF,    color(255,  40,  40, 255));  // bass  (innermost)
  drawBlob( 70,  70, lowMidF,  color(200, 140,   0, 160));  // low-mid
  drawBlob(100,  60, midF,     color(255, 255,   0, 140));  // mid
  drawBlob(130,  60, highMidF, color( 80, 150, 255, 120));  // high-mid
  drawBlob(160,  50, trebleF,  color(180,  80, 255, 200));  // treble (outermost)

  t += (deltaTime / 1000) * 1;         // advance noise field
}

// ────────────────────────────────────────────────────────
// helper: one “blobby sphere” made with TRIANGLE_STRIP
function drawBlob(baseR, noiseAmp, factor, col) {
  fill(col);
  beginShape(TRIANGLE_STRIP);
  for (let lat = 0; lat <= PI;  lat += PI / 70) {
    for (let lon = 0; lon <= TWO_PI; lon += PI / 70) {
      const r = baseR + noise(t + lat, lon) * noiseAmp * factor;
      vertex(
        r * sin(lat) * cos(lon),
        r * sin(lat) * sin(lon),
        r * cos(lat)
      );
    }
  }
  endShape(CLOSE);
}
