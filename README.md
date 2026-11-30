# p5.js Reactive Audio

Nested, noise-driven 3D blobs in p5.js that move with whatever the microphone hears.

[![Audio-reactive blobs responding to sound](media/preview.gif)](media/demo.mp4)

▶ [Watch the full recording](media/demo.mp4)

## How it works

The sketch listens to the microphone through `p5.sound` and splits the sound into five frequency bands with an FFT: bass, low-mid, mid, high-mid and treble. Each band drives one blob, nested from the inside out, so bass makes the core swell in big, slow pulses and treble makes the outer shell twitch.

Each blob is a sphere built from a triangle strip whose radius is pushed out by Perlin noise. The band's energy scales how far the noise reaches, and the whole form slowly rotates in WebGL.

## Run it

The mic only works when the page is served, not opened as a file:

```sh
python3 -m http.server
```

Then open http://localhost:8000, allow microphone access, and make some noise.

`sketch.js` is the five-band version; `sketch1.js` is an earlier variation.

## Built with

[p5.js](https://p5js.org) and p5.sound
