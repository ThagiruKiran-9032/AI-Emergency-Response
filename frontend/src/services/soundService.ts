class SoundService {
  private audioCtx: AudioContext | null = null;
  private isMuted: boolean = false;
  private sirenOsc1: OscillatorNode | null = null;
  private sirenOsc2: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenTimer: number | null = null;
  private isPlaying: boolean = false;

  private initCtx() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopSiren();
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Synthesizes an authentic, high-decibel industrial danger siren
   * using dual-oscillator continuous pitch sweep (wailing emergency horn).
   */
  public playSiren() {
    if (this.isMuted || this.isPlaying) return;
    this.initCtx();
    if (!this.audioCtx) return;

    try {
      this.isPlaying = true;
      const now = this.audioCtx.currentTime;

      // Primary Wailing Siren Oscillator (Sawtooth waveform)
      this.sirenOsc1 = this.audioCtx.createOscillator();
      this.sirenOsc1.type = 'sawtooth';
      this.sirenOsc1.frequency.setValueAtTime(500, now);

      // Secondary Harmonics Oscillator (Square waveform for industrial horn rumble)
      this.sirenOsc2 = this.audioCtx.createOscillator();
      this.sirenOsc2.type = 'square';
      this.sirenOsc2.frequency.setValueAtTime(250, now);

      // Master Gain Volume Control
      this.sirenGain = this.audioCtx.createGain();
      this.sirenGain.gain.setValueAtTime(0.12, now);

      // Connect nodes
      this.sirenOsc1.connect(this.sirenGain);
      this.sirenOsc2.connect(this.sirenGain);
      this.sirenGain.connect(this.audioCtx.destination);

      this.sirenOsc1.start(now);
      this.sirenOsc2.start(now);

      // Continuous pitch sweep loop (Wails up to 980Hz and down to 450Hz repeatedly)
      let goingUp = true;
      const sweepCycle = () => {
        if (!this.isPlaying || !this.audioCtx || !this.sirenOsc1 || !this.sirenOsc2) return;
        const time = this.audioCtx.currentTime;
        const targetFreq1 = goingUp ? 980 : 450;
        const targetFreq2 = goingUp ? 490 : 225;

        this.sirenOsc1.frequency.exponentialRampToValueAtTime(targetFreq1, time + 0.8);
        this.sirenOsc2.frequency.exponentialRampToValueAtTime(targetFreq2, time + 0.8);

        goingUp = !goingUp;
      };

      sweepCycle();
      this.sirenTimer = window.setInterval(sweepCycle, 850);
    } catch (e) {
      console.error('Audio siren synthesis error:', e);
      this.stopSiren();
    }
  }

  public stopSiren() {
    this.isPlaying = false;

    if (this.sirenTimer) {
      clearInterval(this.sirenTimer);
      this.sirenTimer = null;
    }

    if (this.sirenGain && this.audioCtx) {
      try {
        this.sirenGain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.1);
      } catch (e) {}
    }

    setTimeout(() => {
      if (this.sirenOsc1) {
        try {
          this.sirenOsc1.stop();
          this.sirenOsc1.disconnect();
        } catch (e) {}
        this.sirenOsc1 = null;
      }
      if (this.sirenOsc2) {
        try {
          this.sirenOsc2.stop();
          this.sirenOsc2.disconnect();
        } catch (e) {}
        this.sirenOsc2 = null;
      }
      this.sirenGain = null;
    }, 120);
  }
}

export const soundService = new SoundService();
