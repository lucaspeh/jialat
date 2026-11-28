/* Shared master bus: level, compression for strong cues, then a soft peak ceiling. */
(function () {
  'use strict';
  const outputs = new WeakMap();
  const knee = .72;
  const curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i++) {
    const sample = 2 * i / (curve.length - 1) - 1;
    const level = Math.abs(sample);
    const over = Math.max(0, level - knee);
    curve[i] = Math.sign(sample) * (level - over * over / (2 * (1 - knee)));
  }
  window.JialatAudioOutput = function (context) {
    if (!outputs.has(context)) {
      const master = context.createGain();
      master.gain.value = 1.32;
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -9;
      compressor.knee.value = 5;
      compressor.ratio.value = 4;
      compressor.attack.value = .003;
      compressor.release.value = .085;
      // Leave headroom after the compressor’s makeup gain.
      const trim = context.createGain();
      trim.gain.value = .79;
      const ceiling = context.createWaveShaper();
      ceiling.curve = curve;
      master.connect(compressor);
      compressor.connect(trim);
      trim.connect(ceiling);
      ceiling.connect(context.destination);
      outputs.set(context, master);
    }
    return outputs.get(context);
  };
})();
