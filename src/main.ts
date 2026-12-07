import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadSavedStats, saveStats, SavedStats } from './platform';
import { BoardScene } from './scene';
import { GameHandle, GameMode } from './types';
import { GameUI } from './ui';

async function bootstrap(): Promise<void> {
  let sceneRef: BoardScene | null = null;
  let uiRef: GameUI | null = null;
  let audioRef: AudioManager | null = null;
  let savedStatsRef: SavedStats | null = null;
  let earlySelectedMode: GameMode | null = null;

  const ui = new GameUI(
    {
      onSelectMode: (mode) => {
        if (sceneRef) {
          sceneRef.startFromTitle(mode);
        } else {
          earlySelectedMode = mode;
        }
      },
      onReturnToTitle: () => {
        sceneRef?.returnToTitle();
      },
      onStartMove: () => {
        sceneRef?.triggerMovementPhase();
      },
      onRestart: () => {
        sceneRef?.restartGame();
      },
      onTutorialNext: () => {
        sceneRef?.advanceTutorialStep();
      },
      onToggleMute: () => {
        if (!audioRef) return false;
        const muted = audioRef.toggleMute();
        if (savedStatsRef) {
          savedStatsRef.muted = muted;
          void saveStats(savedStatsRef);
        }
        return muted;
      },
      onRulesOpenChange: (open) => {
        if (open) {
          sceneRef?.clearHoverTooltips();
        }
        if (sceneRef?.puzzleState) {
          ui.sync(sceneRef.puzzleState);
        }
      },
    },
    false,
  );
  uiRef = ui;

  // Wait briefly for @font-face fonts so Phaser Canvas/WebGL text renders cleanly
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 400)),
    ]);
  }

  const savedStats: SavedStats = await loadSavedStats();
  savedStatsRef = savedStats;
  const audio = new AudioManager(savedStats.muted);
  audioRef = audio;
  ui.updateMuteButton(savedStats.muted);
  audio.startTitleBgm();

  const boardScene = new BoardScene();
  sceneRef = boardScene;
  if (earlySelectedMode) {
    boardScene.startFromTitle(earlySelectedMode);
    earlySelectedMode = null;
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0a0b1e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
  });

  game.scene.add('BoardScene', boardScene, true, {
    audio,
    hooks: {
      onStateChanged: (state) => {
        uiRef?.sync(state);
        updateWindowGameHandle(state);
      },
      onToast: (msg) => {
        uiRef?.showToast(msg);
      },
      onVictoryCleared: (turn) => {
        savedStats.clears += 1;
        savedStats.bestTurn =
          savedStats.bestTurn === null ? turn : Math.min(savedStats.bestTurn, turn);
        void saveStats(savedStats);
      },
      onModeBanner: (mode) => {
        uiRef?.showModeBanner(mode);
      },
      isRulesOpen: () => uiRef?.isRulesOpen() ?? false,
    },
  });

  // Keyboard shortcuts: R to restart anytime (except while rules modal blocks, or allow Escape to close rules)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.isRulesOpen()) {
      ui.setRulesOpen(false);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && sceneRef && sceneRef.puzzleState.screen === 'title') {
      e.preventDefault();
      sceneRef.startFromTitle('invasion');
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      if (ui.isRulesOpen()) {
        ui.setRulesOpen(false);
      }
      if (sceneRef && sceneRef.puzzleState.screen !== 'title') {
        sceneRef.restartGame();
      }
    }
  });

  // Deterministic window.game debug/state handle
  const gameHandle: GameHandle = {
    state: {
      mode: 'invasion',
      screen: 'title',
      outcome: 'none',
      turn: 1,
      phase: 'thinking',
      operationsUsed: 0,
      humansRemaining: 8,
      aliensRemaining: 1,
      score: 1,
      lives: 4,
      player: { x: 0, y: 0 },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      let t = performance.now();
      for (let i = 0; i < steps; i++) {
        t += 16.6667;
        game.step(t, 16.6667);
      }
    },
    pause() {
      game.scene.pause('BoardScene');
    },
    resume() {
      game.scene.resume('BoardScene');
    },
    _scene: boardScene,
  };

  function updateWindowGameHandle(state: BoardScene['puzzleState']): void {
    const humansRemaining = state.characters.filter((c) => c.kind === 'human').length;
    const aliensRemaining = state.characters.filter((c) => c.kind === 'alien').length;
    const primaryUnit =
      state.mode === 'survival'
        ? state.characters.find((c) => c.kind === 'human')
        : state.characters.find((c) => c.kind === 'alien');

    gameHandle.state.mode = state.mode;
    gameHandle.state.screen = state.screen;
    gameHandle.state.outcome = state.outcome;
    gameHandle.state.turn = state.turn;
    gameHandle.state.maxTurns = state.maxTurns;
    gameHandle.state.phase = state.phase;
    gameHandle.state.operationsUsed = state.operationsUsed;
    gameHandle.state.maxOperations = state.maxOperations;
    gameHandle.state.humansRemaining = humansRemaining;
    gameHandle.state.aliensRemaining = aliensRemaining;
    gameHandle.state.score =
      state.mode === 'survival' ? humansRemaining : 9 - humansRemaining;
    gameHandle.state.lives = state.maxTurns - state.turn + 1;
    gameHandle.state.player = {
      x: primaryUnit ? primaryUnit.room : 0,
      y: state.turn,
    };
  }

  window.game = gameHandle;
}

void bootstrap();
