let t = 0;
let mic, amp;
let lowSmooth = 0, highSmooth = 0;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  noStroke();

  userStartAudio();
  mic = new p5.AudioIn();
  mic.start(() => console.log("✅ mic permission OK"));

  amp = new p5.Amplitude();
  amp.setInput(mic);
  
  fft = new p5.FFT(0.8, 1024);   // 0.8 smoothing, 1024 bins
  fft.setInput(mic);

  textFont("monospace", 12);
}

function draw() {
  background(0);
  rotateY(frameCount * 0.01);
  rotateX(frameCount * 0.005);
  fft.analyze();

  // --- mic level
  
  const level = amp.getLevel();            // 0‒1
  const ampFactor = map(level, 0, 0.05, 0.8, 5.0);

  const SPLIT = 1000;          // bottom half <1 kHz, top half >1 kHz

  // raw FFT energy for each half of the spectrum
  const bass = fft.getEnergy("bass");         // 20–250 Hz
  const lowRaw  = fft.getEnergy("lowMid");   // 140–400 Hz
  const mid  = fft.getEnergy("mid");           // 250–2.6 kHz
  const highRaw = fft.getEnergy("highMid");   // 2.6–5.2 kHz
  const treble = fft.getEnergy("treble");  
  

  //const lowFactor  = map(lowRaw,  0, 120, 0.8, 10.0);
  //const highFactor = map(highRaw, 0, 120, 0.8, 20.0);

  lowSmooth  = lerp(lowSmooth,  lowRaw,  0.8);
  highSmooth = lerp(highSmooth, highRaw, 1);

  const lowFactor  = map(lowSmooth,  0, 16, 0.3, 1.0);
  const highFactor = map(highSmooth, 0, 8, 0.3, 1.0);


  // --- mesh
fill( 111, 200, 0, 190);
  beginShape(TRIANGLE_STRIP);
  for (let lat = 0; lat <= PI; lat += PI / 70) {
    for (let lon = 0; lon <= TWO_PI; lon += PI / 70) {
      const r = 40 + noise(t + lat, lon) * 100 * highFactor;
      vertex(
        r * sin(lat) * cos(lon),
        r * sin(lat) * sin(lon),
        r * cos(lat)
      );
    }
  }
  endShape(CLOSE);
  
fill( 80, 150, 255, 100);
push();                       // save the current matrix
  translate(1, 1, 0);
beginShape(TRIANGLE_STRIP);
  for (let lat = 0; lat <= PI; lat += PI / 800) {
    for (let lon = 0; lon <= TWO_PI; lon += PI / 70) {
      const r = 10 + noise(t + lat, lon) * 100 * lowFactor;
      vertex(
        r * sin(lat) * cos(lon),
        r * sin(lat) * sin(lon),
        r * cos(lat)
      );
    }
  }
  endShape(CLOSE);

  t += (deltaTime / 1000) * 0.4;

  // debug readout every 10 frames
  if (frameCount % 10 === 0) {
    console.log(
      "level:",     level.toFixed(3),
      "ampFactor:", ampFactor.toFixed(2)
    );
  }
}
