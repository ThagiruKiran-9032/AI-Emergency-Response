class VoiceService {
  private synth: SpeechSynthesis | null = null;
  private isMuted: boolean = false;
  private lastSpokenText: string = '';

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted && this.synth) {
      this.synth.cancel();
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public speakAlert(message: string) {
    if (this.isMuted || !this.synth || !message) return;
    if (message === this.lastSpokenText && this.synth.speaking) return;

    try {
      this.synth.cancel(); // Stop current speech before new announcement
      this.lastSpokenText = message;

      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 0.9;

      this.synth.speak(utterance);
    } catch (e) {
      console.error('Speech synthesis error:', e);
    }
  }

  public stopSpeech() {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}

export const voiceService = new VoiceService();
