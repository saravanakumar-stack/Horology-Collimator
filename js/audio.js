export class AudioManager {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.musicGain = null;
    this.effectsGain = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.volume = 0.45;
    this.musicNodes = [];
    this.musicTimer = null;
  }

  ensureContext() {
    if (this.context) {
      if (this.context.state === "suspended") {
        this.context.resume();
      }
      return true;
    }

    if (typeof window === "undefined") {
      return false;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return false;
    }

    this.context = new AudioContextClass();
    this.masterGain = this.context.createGain();
    this.musicGain = this.context.createGain();
    this.effectsGain = this.context.createGain();

    this.masterGain.gain.value = this.volume;
    this.musicGain.gain.value = 0.16;
    this.effectsGain.gain.value = 0.42;

    this.musicGain.connect(this.masterGain);
    this.effectsGain.connect(this.masterGain);
    this.masterGain.connect(this.context.destination);
    return true;
  }

  startMusic() {
    if (!this.ensureContext() || !this.musicEnabled || this.musicNodes.length > 0) {
      return;
    }

    const now = this.context.currentTime;
    const notes = [110, 146.83, 164.81, 220, 164.81, 146.83];

    notes.forEach((frequency, index) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = index % 2 === 0 ? "triangle" : "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
      oscillator.connect(gain);
      gain.connect(this.musicGain);
      oscillator.start(now + index * 1.35);
      oscillator.stop(now + index * 1.35 + 3.9);
      this.musicNodes.push(oscillator);
    });

    this.musicTimer = window.setTimeout(() => {
      this.musicNodes.length = 0;
      this.musicTimer = null;
      if (this.musicEnabled) {
        this.startMusic();
      }
    }, 8500);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }

    for (const oscillator of this.musicNodes) {
      try {
        oscillator.stop();
      } catch (error) {
        // The oscillator may already have stopped.
      }
    }
    this.musicNodes.length = 0;
  }

  playTone(frequency, duration = 0.12, type = "triangle", volume = 0.2, delay = 0) {
    if (!this.ensureContext() || !this.effectsEnabled) {
      return;
    }

    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(Math.max(0.0001, volume), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(this.effectsGain);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  play(name) {
    if (name === "select") {
      this.playTone(260, 0.08, "triangle", 0.16);
    } else if (name === "placed") {
      this.playTone(220, 0.12, "triangle", 0.22);
      this.playTone(330, 0.18, "triangle", 0.18, 0.10);
    } else if (name === "valve") {
      this.playTone(150, 0.055, "square", 0.10);
    } else if (name === "invalid") {
      this.playTone(95, 0.16, "sawtooth", 0.15);
    } else if (name === "activate") {
      this.playTone(180, 0.25, "triangle", 0.22);
      this.playTone(270, 0.28, "triangle", 0.20, 0.16);
      this.playTone(410, 0.35, "sine", 0.18, 0.34);
    } else if (name === "completion") {
      [330, 440, 554, 660].forEach((frequency, index) => {
        this.playTone(frequency, 0.35, "triangle", 0.16, index * 0.12);
      });
    } else if (name === "escapementTick") {
      this.playTone(880, 0.02, "square", 0.04);
    } else if (name === "hint") {
      this.playTone(523.25, 0.18, "sine", 0.12);
      this.playTone(659.25, 0.22, "sine", 0.1, 0.09);
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = enabled;
  }

  setVolume(volume) {
    this.volume = Math.min(1, Math.max(0, volume));
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.03);
    }
  }

  pause() {
    if (this.context && this.context.state === "running") {
      this.context.suspend();
    }
  }

  resume() {
    if (this.ensureContext() && this.context.state === "suspended") {
      this.context.resume();
    }
  }

  muteAll() {
    this.setMusicEnabled(false);
    this.setEffectsEnabled(false);
  }

  isMuted() {
    return !this.musicEnabled && !this.effectsEnabled;
  }

  getAudioState() {
    return {
      musicEnabled: this.musicEnabled,
      effectsEnabled: this.effectsEnabled,
      volume: this.volume,
      muted: this.isMuted()
    };
  }

  destroy() {
    this.stopMusic();
    if (this.context) {
      this.context.close();
      this.context = null;
    }
  }
}
