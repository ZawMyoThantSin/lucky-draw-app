"use client";

import { useRef, useState, useCallback, useEffect } from "react";

/**
 * useSoundEffects — synthesises sound using the Web Audio API.
 * No external audio files are required.
 */
export function useSoundEffects() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const drumrollNodesRef = useRef<{ osc: OscillatorNode; gain: GainNode }[]>([]);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const bgMusicRef = useRef<{ osc: OscillatorNode; gain: GainNode } | null>(null);
  const drumrollIntervalRef = useRef<NodeJS.Timeout | null>(null);//add
  const bgMusicIntervalRef = useRef<NodeJS.Timeout | null>(null);//added

  const getCtx = useCallback((): AudioContext => {
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      audioCtxRef.current = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
    }
    return audioCtxRef.current;
  }, []);

  /* original
  const getCtx = useCallback((): AudioContext => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioCtxRef.current;
  }, []);
  */

  /** Drum roll sound — rapid low-frequency hits */
  const playDrumroll = useCallback(() => {
    const ctx = getCtx();
    if (ctx.state === "closed") return;// added
    if (ctx.state === "suspended") ctx.resume();

    const interval = setInterval(() => {
      const now = ctx.currentTime;
      const bufferSize = ctx.sampleRate * 0.05;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 4);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 200;
      filter.Q.value = 2;

      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.05);

      drumrollNodesRef.current.push({ osc: source as unknown as OscillatorNode, gain });
    }, 80);

    // (drumrollNodesRef.current as unknown as { interval: NodeJS.Timeout }).interval = interval; original
    
    drumrollIntervalRef.current = interval;//added
  }, [getCtx]);

  /** Stop drumroll */
  const stopDrumroll = useCallback(() => {
    if (drumrollIntervalRef.current) {
      clearInterval(drumrollIntervalRef.current);
      drumrollIntervalRef.current = null;
    }
  }, []);
  /* original
  const stopDrumroll = useCallback(() => {
    const nodes = drumrollNodesRef.current as unknown as { interval?: NodeJS.Timeout };
    if (nodes.interval) {
      clearInterval(nodes.interval);
      delete nodes.interval;
    }
  }, []);
  */

  /** Water splash / Ozi reveal sound */
  const playWaterSplash = useCallback(() => {
    const ctx = getCtx();
    if (ctx.state === "closed") return;// added
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;

    // White noise burst
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.5, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1000;

    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.3);

    // Bright "ding" tone on top
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.4, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }, [getCtx]);

  /** Toggle background music (simple festive loop) */
  const toggleMusic = useCallback(() => {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();

    if (musicEnabled) {
      // Stop music
      if (bgMusicIntervalRef.current) {
        clearInterval(bgMusicIntervalRef.current);
        bgMusicIntervalRef.current = null;
      }
      /* original
      if (bgMusicRef.current) {
        bgMusicRef.current.gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        setTimeout(() => {
          bgMusicRef.current?.osc.stop();
          bgMusicRef.current = null;
        }, 500);
      }
      */
      setMusicEnabled(false);
    } else {
      // Simple festive tone sequence looped
      const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 698.46, 659.25, 587.33];
      let noteIdx = 0;
      const beatDuration = 0.4;

      const playNote = () => {
        const now = ctx.currentTime;
        const freq = notes[noteIdx % notes.length];
        noteIdx++;

        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = freq;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + beatDuration * 0.85);

        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + beatDuration);

        bgMusicRef.current = { osc, gain };
      };

      /* original
      const intervalId = setInterval(playNote, beatDuration * 1000);
      playNote();
      // Store interval id on the ref for cleanup
      (bgMusicRef.current as unknown as { intervalId: NodeJS.Timeout } | null) = { intervalId } as unknown as null;
      */
      const intervalId = setInterval(playNote, beatDuration * 1000);
      bgMusicIntervalRef.current = intervalId;
      setMusicEnabled(true);

      return () => clearInterval(intervalId);
    }
  }, [getCtx, musicEnabled]);

  useEffect(() => {
    return () => {
      //audioCtxRef.current?.close();//original
      audioCtxRef.current?.suspend();//added
    };
  }, []);

  return { playDrumroll, stopDrumroll, playWaterSplash, toggleMusic, musicEnabled };
}
