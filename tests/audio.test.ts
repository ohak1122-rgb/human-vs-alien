import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const hoisted = vi.hoisted(() => {
  type HowlConfig = {
    src: string[];
    loop?: boolean;
    volume?: number;
    preload?: boolean;
    onplay?: (id: number) => void;
    onplayerror?: (id: number, err: unknown) => void;
    onloaderror?: (id: number, err: unknown) => void;
    onstop?: (id: number) => void;
  };

  const mockHowlInstances: MockHowl[] = [];

  class MockHowl {
    public config: HowlConfig;
    public loadState: 'loading' | 'loaded' = 'loaded';
    public playCalls = 0;
    public isPlayingState = false;
    public blockNextPlay = false;
    private nextId = 1;
    private onceListeners = new Map<string, Array<() => void>>();

    constructor(config: HowlConfig) {
      this.config = config;
      mockHowlInstances.push(this);
    }

    state(): 'loading' | 'loaded' {
      return this.loadState;
    }

    playing(): boolean {
      return this.isPlayingState;
    }

    play(): number {
      this.playCalls += 1;
      const id = this.nextId++;
      if (this.blockNextPlay) {
        this.blockNextPlay = false;
        this.isPlayingState = false;
        this.config.onplayerror?.(id, 'autoplay blocked');
        return id;
      }
      this.isPlayingState = true;
      this.config.onplay?.(id);
      return id;
    }

    once(event: string, fn: () => void): void {
      const arr = this.onceListeners.get(event) ?? [];
      arr.push(fn);
      this.onceListeners.set(event, arr);
    }

    emitOnce(event: string): void {
      const arr = this.onceListeners.get(event) ?? [];
      this.onceListeners.delete(event);
      for (const fn of arr) fn();
    }
  }

  const mockHowlerState = {
    muted: false,
    ctx: {
      state: 'running' as 'running' | 'suspended',
      resume: vi.fn<() => Promise<void>>(),
    },
  };

  return { MockHowl, mockHowlInstances, mockHowlerState };
});

vi.mock('howler', () => ({
  Howl: hoisted.MockHowl,
  Howler: {
    mute: (muted: boolean) => {
      hoisted.mockHowlerState.muted = muted;
    },
    get ctx() {
      return hoisted.mockHowlerState.ctx;
    },
  },
}));

import { AudioManager } from '../src/audio';

describe('AudioManager title BGM and autoplay handling', () => {
  const windowListeners = new Map<string, Set<EventListener>>();

  beforeEach(() => {
    hoisted.mockHowlInstances.length = 0;
    hoisted.mockHowlerState.muted = false;
    hoisted.mockHowlerState.ctx.state = 'running';
    hoisted.mockHowlerState.ctx.resume = vi.fn().mockResolvedValue(undefined);
    windowListeners.clear();

    vi.stubGlobal('window', {
      addEventListener: (type: string, listener: EventListener) => {
        const set = windowListeners.get(type) ?? new Set<EventListener>();
        set.add(listener);
        windowListeners.set(type, set);
      },
      removeEventListener: (type: string, listener: EventListener) => {
        windowListeners.get(type)?.delete(listener);
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function dispatchWindowEvent(type: string): void {
    const listeners = Array.from(windowListeners.get(type) ?? []);
    for (const fn of listeners) {
      fn(new Event(type));
    }
  }

  it('starts BGM on the title screen without overlapping when gameplay starts or returns to title', () => {
    const audio = new AudioManager(false);
    audio.startTitleBgm();

    const bgm = hoisted.mockHowlInstances[0];
    expect(bgm.config.src).toEqual(['assets/audio/bgm.ogg', 'assets/audio/bgm.mp3']);
    expect(bgm.config.loop).toBe(true);
    expect(bgm.playCalls).toBe(1);
    expect(audio.isBgmPlaying()).toBe(true);

    // Entering gameplay and returning to title must not start a second overlapping BGM
    audio.unlockAndStartBgm();
    audio.unlockAndStartBgm();
    expect(bgm.playCalls).toBe(1);
    expect(audio.isBgmPlaying()).toBe(true);
    audio.dispose();
  });

  it('handles blocked autoplay on title screen and starts on first pointer/key interaction', () => {
    hoisted.mockHowlerState.ctx.state = 'suspended';
    hoisted.mockHowlerState.ctx.resume = vi.fn().mockRejectedValue(new Error('Autoplay blocked'));

    const audio = new AudioManager(false);
    audio.startTitleBgm();

    const bgm = hoisted.mockHowlInstances[0];
    expect(bgm.playCalls).toBe(0);
    expect(audio.isBgmPlaying()).toBe(false);
    expect(windowListeners.get('pointerdown')?.size).toBe(1);
    expect(windowListeners.get('keydown')?.size).toBe(1);

    // Simulate first user click unlocking AudioContext
    hoisted.mockHowlerState.ctx.state = 'running';
    hoisted.mockHowlerState.ctx.resume = vi.fn().mockResolvedValue(undefined);
    dispatchWindowEvent('pointerdown');

    expect(bgm.playCalls).toBe(1);
    expect(audio.isBgmPlaying()).toBe(true);
    expect(windowListeners.get('pointerdown')?.size).toBe(0);
    expect(windowListeners.get('keydown')?.size).toBe(0);
    audio.dispose();
  });

  it('does not queue duplicate BGM plays when still loading', () => {
    const audio = new AudioManager(false);
    audio.init();
    const bgm = hoisted.mockHowlInstances[0];
    bgm.loadState = 'loading';

    audio.startTitleBgm();
    audio.unlockAndStartBgm();
    expect(bgm.playCalls).toBe(0);

    bgm.loadState = 'loaded';
    bgm.emitOnce('load');
    expect(bgm.playCalls).toBe(1);
    expect(audio.isBgmPlaying()).toBe(true);
    audio.dispose();
  });

  it('respects initial mute state and toggles cleanly', () => {
    const audio = new AudioManager(true);
    expect(audio.isMuted()).toBe(true);
    expect(hoisted.mockHowlerState.muted).toBe(true);

    audio.startTitleBgm();
    expect(hoisted.mockHowlerState.muted).toBe(true);

    expect(audio.toggleMute()).toBe(false);
    expect(hoisted.mockHowlerState.muted).toBe(false);
    expect(audio.isBgmPlaying()).toBe(true);

    expect(audio.toggleMute()).toBe(true);
    expect(hoisted.mockHowlerState.muted).toBe(true);
    audio.dispose();
  });
});
