import { GameMode, Outcome, Phase, PuzzleState } from './types';

export interface UICallbacks {
  onSelectMode: (mode: GameMode) => void;
  onReturnToTitle: () => void;
  onStartMove: () => void;
  onRestart: () => void;
  onTutorialNext: () => void;
  onToggleMute: () => boolean;
  onRulesOpenChange: (open: boolean) => void;
}

export class GameUI {
  private hudModePill = document.getElementById('hud-mode-pill')!;
  private hudMode = document.getElementById('hud-mode')!;
  private hudStatsGroup = document.getElementById('hud-stats-group');
  private hudTurnPill = document.getElementById('hud-turn-pill')!;
  private hudTurn = document.getElementById('hud-turn')!;
  private hudOpsPill = document.getElementById('hud-ops-pill')!;
  private hudOps = document.getElementById('hud-ops')!;
  private hudOpsMax = document.getElementById('hud-ops-max')!;
  private hudPhasePill = document.getElementById('hud-phase-pill')!;
  private hudPhase = document.getElementById('hud-phase')!;
  private hudCountPill = document.getElementById('hud-count-pill')!;
  private hudHumans = document.getElementById('hud-humans')!;
  private hudAliens = document.getElementById('hud-aliens')!;
  private hudHint = document.getElementById('hud-hint')!;

  private tutorialPanel = document.getElementById('tutorial-panel')!;
  private tutorialSteps = document.getElementById('tutorial-steps')!;
  private tutorialTitle = document.getElementById('tutorial-title')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private btnTutorialNext = document.getElementById('btn-tutorial-next') as HTMLButtonElement;

  private goalBanner = document.getElementById('goal-banner')!;
  private goalBannerMode = document.getElementById('goal-banner-mode')!;
  private goalBannerText = document.getElementById('goal-banner-text')!;

  private btnStartMove = document.getElementById('btn-start-move') as HTMLButtonElement;
  private btnRules = document.getElementById('btn-rules') as HTMLButtonElement;
  private btnRulesClose = document.getElementById('btn-rules-close') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnTitleMute = document.getElementById('btn-title-mute') as HTMLButtonElement | null;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnTitle = document.getElementById('btn-title') as HTMLButtonElement;
  private btnModeInvasion = document.getElementById('btn-mode-invasion') as HTMLButtonElement;
  private btnModeSurvival = document.getElementById('btn-mode-survival') as HTMLButtonElement;
  private btnModeTutorial = document.getElementById('btn-mode-tutorial') as HTMLButtonElement;
  private btnVictoryRetry = document.getElementById('btn-victory-retry') as HTMLButtonElement;
  private btnVictoryTitle = document.getElementById('btn-victory-title') as HTMLButtonElement;
  private btnGameoverRetry = document.getElementById('btn-gameover-retry') as HTMLButtonElement;
  private btnGameoverTitle = document.getElementById('btn-gameover-title') as HTMLButtonElement;
  private btnTutInvasion = document.getElementById('btn-tut-invasion') as HTMLButtonElement;
  private btnTutSurvival = document.getElementById('btn-tut-survival') as HTMLButtonElement;
  private btnTutTitle = document.getElementById('btn-tut-title') as HTMLButtonElement;

  private rulesTitle = document.getElementById('rules-title')!;
  private rulesContentInvasion = document.getElementById('rules-content-invasion')!;
  private rulesContentSurvival = document.getElementById('rules-content-survival')!;

  private victoryTitle = document.getElementById('victory-title')!;
  private victorySub = document.getElementById('victory-sub')!;
  private gameoverSub = document.getElementById('gameover-sub')!;
  private gameoverDesc = document.getElementById('gameover-desc')!;

  private uiLayer = document.getElementById('ui-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private rulesOverlay = document.getElementById('rules-overlay')!;
  private victoryOverlay = document.getElementById('victory-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private tutorialCompleteOverlay = document.getElementById('tutorial-complete-overlay')!;
  private toastEl = document.getElementById('toast')!;

  private toastTimer: number | null = null;
  private bannerTimer: number | null = null;
  private rulesOpen = false;
  private tutorialCompleteOpen = false;
  private callbacks: UICallbacks;

  constructor(callbacks: UICallbacks, initialMuted = false) {
    this.callbacks = callbacks;
    this.updateMuteButton(initialMuted);

    this.btnModeInvasion.addEventListener('click', () => {
      this.setTutorialCompleteOpen(false);
      this.callbacks.onSelectMode('invasion');
    });

    this.btnModeSurvival.addEventListener('click', () => {
      this.setTutorialCompleteOpen(false);
      this.callbacks.onSelectMode('survival');
    });

    this.btnModeTutorial.addEventListener('click', () => {
      this.setTutorialCompleteOpen(false);
      this.callbacks.onSelectMode('tutorial');
    });

    this.btnTutInvasion.addEventListener('click', () => {
      this.setTutorialCompleteOpen(false);
      this.callbacks.onSelectMode('invasion');
    });

    this.btnTutSurvival.addEventListener('click', () => {
      this.setTutorialCompleteOpen(false);
      this.callbacks.onSelectMode('survival');
    });

    this.btnTutTitle.addEventListener('click', () => {
      this.setTutorialCompleteOpen(false);
      this.callbacks.onReturnToTitle();
    });

    this.btnTitle.addEventListener('click', () => {
      if (this.rulesOpen) this.setRulesOpen(false);
      this.setTutorialCompleteOpen(false);
      this.hideModeBanner();
      this.callbacks.onReturnToTitle();
    });

    this.btnStartMove.addEventListener('click', () => {
      if (this.rulesOpen) return;
      this.hideModeBanner();
      this.callbacks.onStartMove();
    });

    this.btnTutorialNext.addEventListener('click', () => {
      if (this.btnTutorialNext.dataset.complete === 'true') {
        this.setTutorialCompleteOpen(true);
      } else {
        this.callbacks.onTutorialNext();
      }
    });

    this.btnRestart.addEventListener('click', () => {
      if (this.rulesOpen) this.setRulesOpen(false);
      this.setTutorialCompleteOpen(false);
      this.callbacks.onRestart();
    });

    this.btnVictoryRetry.addEventListener('click', () => {
      this.callbacks.onRestart();
    });

    this.btnVictoryTitle.addEventListener('click', () => {
      this.callbacks.onReturnToTitle();
    });

    this.btnGameoverRetry.addEventListener('click', () => {
      this.callbacks.onRestart();
    });

    this.btnGameoverTitle.addEventListener('click', () => {
      this.callbacks.onReturnToTitle();
    });

    this.btnRules.addEventListener('click', () => {
      this.setRulesOpen(true);
    });

    this.btnRulesClose.addEventListener('click', () => {
      this.setRulesOpen(false);
    });

    this.rulesOverlay.addEventListener('click', (e) => {
      if (e.target === this.rulesOverlay) {
        this.setRulesOpen(false);
      }
    });

    this.goalBanner.addEventListener('click', () => {
      this.hideModeBanner();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.updateMuteButton(muted);
    });

    this.btnTitleMute?.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.updateMuteButton(muted);
    });
  }

  isRulesOpen(): boolean {
    return this.rulesOpen;
  }

  setRulesOpen(open: boolean): void {
    this.rulesOpen = open;
    this.rulesOverlay.classList.toggle('open', open);
    this.callbacks.onRulesOpenChange(open);
  }

  setTutorialCompleteOpen(open: boolean): void {
    this.tutorialCompleteOpen = open;
    this.tutorialCompleteOverlay.classList.toggle('open', open);
  }

  updateMuteButton(muted: boolean): void {
    const icon = muted ? '🔇' : '🔊';
    this.btnMute.textContent = icon;
    if (this.btnTitleMute) {
      this.btnTitleMute.textContent = icon;
    }
  }

  showModeBanner(mode: 'invasion' | 'survival'): void {
    const isSurvival = mode === 'survival';
    this.goalBanner.classList.remove('banner-invasion', 'banner-survival');
    this.goalBanner.classList.add(isSurvival ? 'banner-survival' : 'banner-invasion');
    this.goalBannerMode.textContent = isSurvival ? '生存戦略' : '侵略戦略';
    this.goalBannerText.textContent = isSurvival
      ? '３ターン以内に宇宙人を上回れ！'
      : '４ターン以内に人間を滅ぼせ！';

    this.goalBanner.classList.add('visible');
    if (this.bannerTimer !== null) {
      window.clearTimeout(this.bannerTimer);
    }
    this.bannerTimer = window.setTimeout(() => {
      this.hideModeBanner();
    }, 2200);
  }

  hideModeBanner(): void {
    this.goalBanner.classList.remove('visible');
    if (this.bannerTimer !== null) {
      window.clearTimeout(this.bannerTimer);
      this.bannerTimer = null;
    }
  }

  showToast(message: string, durationMs = 1800): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  sync(state: PuzzleState): void {
    const isTutorial = state.mode === 'tutorial';
    const isSurvival = state.mode === 'survival';
    const humansCount = state.characters.filter((c) => c.kind === 'human').length;
    const aliensCount = state.characters.filter((c) => c.kind === 'alien').length;

    if (state.screen === 'title') {
      this.hideModeBanner();
      this.setTutorialCompleteOpen(false);
    }

    this.hudMode.textContent = isTutorial ? 'チュートリアル' : isSurvival ? '生存戦略' : '侵略戦略';
    this.hudModePill.classList.remove('mode-invasion', 'mode-survival', 'mode-tutorial');
    this.hudModePill.classList.add(`mode-${state.mode}`);

    // Hide standard match pills during tutorial for a clean, focused screen
    if (this.hudStatsGroup) {
      this.hudStatsGroup.style.display = isTutorial ? 'none' : 'flex';
    }
    this.hudTurnPill.style.display = isTutorial ? 'none' : 'flex';
    this.hudOpsPill.style.display = isTutorial ? 'none' : 'flex';
    this.hudPhasePill.style.display = isTutorial ? 'none' : 'flex';
    this.hudCountPill.style.display = isTutorial ? 'none' : 'flex';
    this.btnRules.style.display = isTutorial ? 'none' : 'inline-flex';

    this.hudTurn.textContent = `TURN ${state.turn} / ${state.maxTurns}`;
    this.hudOps.textContent = String(state.operationsUsed);
    this.hudOpsMax.textContent = String(state.maxOperations);
    this.hudHumans.textContent = `人間 ${humansCount}`;
    this.hudAliens.textContent = `宇宙人 ${aliensCount}`;

    const phaseText: Record<Phase, string> = {
      thinking: '思考',
      moving: '移動',
      result: '結果',
    };
    this.hudPhase.textContent = phaseText[state.phase];

    this.hudPhasePill.classList.remove('phase-thinking', 'phase-moving', 'phase-result');
    this.hudPhasePill.classList.add(`phase-${state.phase}`);

    // Tutorial panel sync
    const tut = state.tutorial;
    if (isTutorial && tut && state.screen === 'playing') {
      this.tutorialPanel.classList.add('visible');
      this.tutorialTitle.textContent = `STEP ${tut.stepIndex + 1} / ${tut.totalSteps}　${tut.title}`;
      this.tutorialText.textContent = tut.instruction;
      this.renderTutorialDots(tut.stepIndex, tut.totalSteps, tut.stepCompleted);

      this.btnTutorialNext.style.display = tut.stepCompleted ? 'inline-flex' : 'none';
      this.btnTutorialNext.dataset.complete = tut.allCompleted ? 'true' : 'false';
      this.btnTutorialNext.textContent = tut.allCompleted ? 'チュートリアル完了！' : '次へ →';

      this.btnStartMove.style.display = tut.stepCompleted ? 'none' : 'inline-flex';
      this.btnStartMove.disabled =
        state.phase !== 'thinking' || !tut.canStartMove || this.rulesOpen;
      this.hudHint.style.display = 'none';
    } else {
      this.tutorialPanel.classList.remove('visible');
      this.btnTutorialNext.style.display = 'none';
      this.btnStartMove.style.display = 'inline-flex';

      const canStartMove =
        state.screen === 'playing' && state.phase === 'thinking' && !this.rulesOpen;
      this.btnStartMove.disabled = !canStartMove;

      if (state.phase === 'thinking') {
        this.hudHint.style.display = '';
        this.hudHint.textContent = isSurvival
          ? '道クリック：封鎖（人間のみ通行不可）'
          : '道クリック：封鎖 ／ 宇宙人ドラッグ：移動変更';
      } else {
        this.hudHint.style.display = 'none';
      }
    }

    this.rulesTitle.textContent = isSurvival ? 'ルール — 生存戦略' : 'ルール — 侵略戦略';
    this.rulesContentInvasion.style.display = isSurvival ? 'none' : 'block';
    this.rulesContentSurvival.style.display = isSurvival ? 'block' : 'none';

    if (isSurvival) {
      this.victoryTitle.textContent = '☆生存成功☆';
      this.victorySub.textContent =
        aliensCount === 0 ? '宇宙人を全滅させた！' : '人間が宇宙人を上回った！';
      if (humansCount === 0) {
        this.gameoverSub.textContent = '人類滅亡…';
        this.gameoverDesc.textContent = 'すべての人間が侵略されました';
      } else {
        this.gameoverSub.textContent = '生存失敗…';
        this.gameoverDesc.textContent = `人間 ${humansCount}人 vs 宇宙人 ${aliensCount}人`;
      }
    } else {
      this.victoryTitle.textContent = '☆侵略完了☆';
      this.victorySub.textContent = 'すべての人間を変換した！';
      this.gameoverSub.textContent = '侵略失敗…';
      this.gameoverDesc.textContent = `${state.maxTurns}ターン以内に滅ぼせませんでした`;
    }

    this.uiLayer.style.display = state.screen === 'title' ? 'none' : 'flex';
    this.titleOverlay.classList.toggle('open', state.screen === 'title');
    this.syncEndOverlay(state.screen === 'gameover' ? state.outcome : 'none');

    if (!isTutorial && this.tutorialCompleteOpen) {
      this.setTutorialCompleteOpen(false);
    }
  }

  private renderTutorialDots(stepIndex: number, totalSteps: number, stepCompleted: boolean): void {
    let html = '';
    for (let i = 0; i < totalSteps; i++) {
      const done = i < stepIndex || (i === stepIndex && stepCompleted);
      const active = i === stepIndex && !stepCompleted;
      const cls = done ? 'tut-dot done' : active ? 'tut-dot active' : 'tut-dot';
      html += `<span class="${cls}">${i + 1}</span>`;
    }
    this.tutorialSteps.innerHTML = html;
  }

  private syncEndOverlay(outcome: Outcome): void {
    this.victoryOverlay.classList.toggle('open', outcome === 'victory');
    this.gameoverOverlay.classList.toggle('open', outcome === 'defeat');
  }
}
