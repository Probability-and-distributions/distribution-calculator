let context: AudioContext | undefined;

/** Un "toc" suave de 90 ms, sintetizado: un tono que cae de 880 a 220 Hz y se apaga rápido. */
export function playClick() {
  if (typeof AudioContext === "undefined") return;
  context ??= new AudioContext();
  // El navegador suspende el audio hasta el primer gesto. Este clic ya es un gesto.
  if (context.state === "suspended") context.resume();
  // currentTime va atrasado respecto al hilo de audio. Sin margen, el tono cae en el pasado y no suena.
  const t = context.currentTime + 0.03;
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.type = "sine";
  tone.frequency.setValueAtTime(880, t);
  tone.frequency.exponentialRampToValueAtTime(220, t + 0.06);
  volume.gain.setValueAtTime(0.0001, t);
  volume.gain.exponentialRampToValueAtTime(0.14, t + 0.005);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  tone.connect(volume).connect(context.destination);
  tone.start(t);
  tone.stop(t + 0.1);
}
