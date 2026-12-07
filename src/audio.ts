import { Howl, Howler } from 'howler';

export type SfxName =
  | 'click'
  | 'block'
  | 'pickup'
  | 'redirect'
  | 'hop'
  | 'bonk'
  | 'invade'
  | 'birth'
  | 'alert'
  | 'trap'
  | 'victory'
  | 'gameover';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private muted = false;
  private unlocked = false;
  private bgmDesired = false;
  private bgmPlayPending = false;
  private bgmSoundId: number | null = null;
  private unlockListenersAttached = false;

  private readonly handleFirstGesture = (): void => {
    this.unlockAndStartBgm();
  };

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm.ogg', 'assets/audio/bgm.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
      onplay: (id) => {
        this.bgmSoundId = id;
        this.bgmPlayPending = false;
        this.unlocked = true;
        this.removeUnlockListeners();
      },
      onplayerror: () => {
        this.bgmPlayPending = false;
        this.bgmSoundId = null;
        this.attachUnlockListeners();
        this.bgm?.once('unlock', () => {
          if (this.bgmDesired && !this.isBgmPlaying()) {
            this.playBgmOnce();
          }
        });
      },
      onloaderror: () => {
        this.bgmPlayPending = false;
      },
      onstop: () => {
        this.bgmPlayPending = false;
        this.bgmSoundId = null;
      },
    });

    const sfxConfig: Array<[SfxName, string, number]> = [
      ['click', 'assets/audio/sfx_click.wav', 0.45],
      ['block', 'assets/audio/sfx_block.wav', 0.5],
      ['pickup', 'assets/audio/sfx_pickup.wav', 0.4],
      ['redirect', 'assets/audio/sfx_redirect.wav', 0.5],
      ['hop', 'assets/audio/sfx_hop.wav', 0.28],
      ['bonk', 'assets/audio/sfx_bonk.wav', 0.48],
      ['invade', 'assets/audio/sfx_invade.wav', 0.55],
      ['birth', 'assets/audio/sfx_birth.wav', 0.5],
      ['alert', 'assets/audio/sfx_alert.wav', 0.45],
      ['trap', 'assets/audio/sfx_trap.wav', 0.55],
      ['victory', 'assets/audio/sfx_victory.wav', 0.6],
      ['gameover', 'assets/audio/sfx_gameover.wav', 0.55],
    ];

    for (const [name, src, volume] of sfxConfig) {
      this.sfx[name] = new Howl({
        src: [src],
        volume,
        preload: true,
      });
    }
  }

  /**
   * Attempt to start BGM immediately (e.g. on title screen boot).
   * If the browser blocks autoplay until a user gesture, arms one-shot
   * pointer/key listeners so BGM starts cleanly on the first interaction.
   */
  startTitleBgm(): void {
    this.init();
    this.bgmDesired = true;

    if (this.isBgmPlaying()) {
      this.removeUnlockListeners();
      return;
    }

    this.attachUnlockListeners();

    const ctx = Howler.ctx;
    if (ctx && ctx.state === 'suspended') {
      try {
        const resumePromise = ctx.resume();
        if (resumePromise && typeof resumePromise.then === 'function') {
          void resumePromise
            .then(() => {
              if (Howler.ctx?.state === 'running') {
                this.unlocked = true;
                this.removeUnlockListeners();
                if (this.bgmDesired && !this.isBgmPlaying()) {
                  this.playBgmOnce();
                }
              }
            })
            .catch(() => {
              // Autoplay blocked; gesture listeners remain attached.
            });
        }
      } catch {
        // Autoplay blocked; gesture listeners remain attached.
      }
      return;
    }

    this.playBgmOnce();
  }

  unlockAndStartBgm(): void {
    this.init();
    this.unlocked = true;
    this.bgmDesired = true;

    const ctx = Howler.ctx;
    if (ctx && ctx.state === 'suspended') {
      try {
        const resumePromise = ctx.resume();
        if (resumePromise && typeof resumePromise.then === 'function') {
          void resumePromise
            .then(() => {
              if (this.bgmDesired && !this.isBgmPlaying()) {
                this.playBgmOnce();
              }
            })
            .catch(() => {
              // Ignore if still blocked; listener remains available if needed.
            });
        }
      } catch {
        // Ignore resume errors.
      }
    }

    if (!this.isBgmPlaying()) {
      this.playBgmOnce();
    } else {
      this.removeUnlockListeners();
    }
  }

  private playBgmOnce(): void {
    if (!this.bgm || !this.bgmDesired) return;
    if (this.isBgmPlaying() || this.bgmPlayPending) return;

    const loadState = typeof this.bgm.state === 'function' ? this.bgm.state() : 'loaded';
    if (loadState === 'loading') {
      this.bgmPlayPending = true;
      this.bgm.once('load', () => {
        this.bgmPlayPending = false;
        if (!this.bgmDesired || this.isBgmPlaying()) return;
        const ctx = Howler.ctx;
        if (ctx && ctx.state === 'suspended') {
          this.attachUnlockListeners();
          return;
        }
        this.playBgmOnce();
      });
      return;
    }

    this.bgmPlayPending = true;
    const id = this.bgm.play();
    if (typeof id === 'number') {
      this.bgmSoundId = id;
    }
  }

  private attachUnlockListeners(): void {
    if (this.unlockListenersAttached || typeof window === 'undefined') return;
    this.unlockListenersAttached = true;
    window.addEventListener('pointerdown', this.handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', this.handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', this.handleFirstGesture, { capture: true, passive: true });
  }

  private removeUnlockListeners(): void {
    if (!this.unlockListenersAttached || typeof window === 'undefined') return;
    this.unlockListenersAttached = false;
    window.removeEventListener('pointerdown', this.handleFirstGesture, true);
    window.removeEventListener('keydown', this.handleFirstGesture, true);
    window.removeEventListener('touchstart', this.handleFirstGesture, true);
  }

  isBgmPlaying(): boolean {
    if (!this.bgm) return false;
    return this.bgmSoundId !== null ? this.bgm.playing(this.bgmSoundId) : this.bgm.playing();
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  play(name: SfxName): void {
    if (!this.unlocked || this.muted) return;
    const sound = this.sfx[name];
    if (sound) {
      sound.play();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(this.muted);
    if (!this.muted && this.bgmDesired && !this.isBgmPlaying()) {
      this.unlockAndStartBgm();
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  dispose(): void {
    this.removeUnlockListeners();
  }
}
