/* Shared peak protection. Normal cues pass through at unity gain. */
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
      const output = context.createWaveShaper();
      output.curve = curve;
      output.connect(context.destination);
      outputs.set(context, output);
    }
    return outputs.get(context);
  };
})();
