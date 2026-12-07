import Phaser from 'phaser';
import { AudioManager } from './audio';
import { VictoryFireworks } from './fireworks';
import {
  ALL_ROADS,
  ALL_ROOMS,
  advanceDragPath,
  assignTurnDestinations,
  createInitialPuzzleState,
  evaluateResultPhase,
  getControllableKind,
  getEffectiveHumanRoute,
  isRoutePrefix,
  predictThinkingTurn,
  redirectAlien,
  resolveMovementPhase,
  roadKey,
  roomToGrid,
  routesEqual,
  toggleRoadBlock,
} from './puzzle';
import {
  TUTORIAL_STEP_COUNT,
  createTutorialStepState,
  markTutorialStepCompleted,
  prepareTutorialNextTurn,
  refreshTutorialMeta,
} from './tutorial';
import {
  CharacterState,
  GameMode,
  MovementPlan,
  PuzzleState,
  ResultOutcome,
  RoadKey,
  RoomId,
} from './types';

interface RoomBounds {
  id: RoomId;
  cx: number;
  cy: number;
  left: number;
  top: number;
  size: number;
}

interface RoadBounds {
  key: RoadKey;
  a: RoomId;
  b: RoomId;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
  horizontal: boolean;
  hitW: number;
  hitH: number;
}

interface CharVisual {
  id: string;
  variantIndex: number;
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
  alertBadge: Phaser.GameObjects.Container;
  bubble: Phaser.GameObjects.Container;
  bubbleText: Phaser.GameObjects.Text;
  orderBadge: Phaser.GameObjects.Container;
  orderText: Phaser.GameObjects.Text;
  statusTag: Phaser.GameObjects.Container;
  statusText: Phaser.GameObjects.Text;
  baseScale: number;
  slotX: number;
  slotY: number;
  bobPhase: number;
  isAnimating: boolean;
}

export interface SceneHooks {
  onStateChanged: (state: PuzzleState) => void;
  onToast: (message: string) => void;
  onVictoryCleared: (turn: number) => void;
  onModeBanner: (mode: 'invasion' | 'survival') => void;
  isRulesOpen: () => boolean;
}

const FONT_STACK = `'VarelaRound', 'Hiragino Maru Gothic ProN', 'Rounded Mplus 1c', 'Yu Gothic', 'Meiryo', sans-serif`;
const DISPLAY_FONT_STACK = `'LilitaOne', 'VarelaRound', 'Hiragino Maru Gothic ProN', 'Yu Gothic', sans-serif`;

function hashVariantIndex(id: string): number {
  const num = Number(id.replace(/\D/g, ''));
  if (!Number.isNaN(num) && num > 0) {
    return (num - 1) % 4;
  }
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % 4;
}

export class BoardScene extends Phaser.Scene {
  public puzzleState!: PuzzleState;
  private audio!: AudioManager;
  private hooks!: SceneHooks;

  private bgImage!: Phaser.GameObjects.Image;
  private starDots: Array<{
    obj: Phaser.GameObjects.Shape;
    speed: number;
    phase: number;
    baseAlpha: number;
    twinkleScale: boolean;
  }> = [];

  private boardGraphics!: Phaser.GameObjects.Graphics;
  private trapGraphics!: Phaser.GameObjects.Graphics;
  private routeGraphics!: Phaser.GameObjects.Graphics;
  private tutorialGraphics!: Phaser.GameObjects.Graphics;
  private effectGraphics!: Phaser.GameObjects.Graphics;

  private roomBounds = new Map<RoomId, RoomBounds>();
  private roadBounds = new Map<RoadKey, RoadBounds>();
  private roomLabels = new Map<RoomId, Phaser.GameObjects.Text>();
  private roomStatusTags = new Map<RoomId, Phaser.GameObjects.Container>();
  private roadZones = new Map<RoadKey, Phaser.GameObjects.Zone>();
  private roadHoverTooltip!: Phaser.GameObjects.Container;
  private roadHoverTooltipBg!: Phaser.GameObjects.Graphics;
  private roadHoverTooltipText!: Phaser.GameObjects.Text;
  private alertHoverTooltip!: Phaser.GameObjects.Container;
  private alertHoverTooltipBg!: Phaser.GameObjects.Graphics;
  private alertHoverTooltipText!: Phaser.GameObjects.Text;

  private charVisuals = new Map<string, CharVisual>();

  private hoveredRoad: RoadKey | null = null;
  private hoveredCharId: string | null = null;
  private selectedAlienId: string | null = null;

  private draggingAlienId: string | null = null;
  private dragGhost: Phaser.GameObjects.Image | null = null;
  private dragHoverRoom: RoomId | null = null;
  private dragPath: RoomId[] = [];
  private lastDragX = 0;
  private lastDragPointerX = 0;
  private lastDragPointerY = 0;

  private roomSize = 140;
  private roadGap = 48;
  private resultTimers: Phaser.Time.TimerEvent[] = [];
  private activeTweens: Phaser.Tweens.Tween[] = [];
  private celebrationTimer: Phaser.Time.TimerEvent | null = null;
  private celebrationObjects: Phaser.GameObjects.GameObject[] = [];
  private resultVfxObjects: Phaser.GameObjects.GameObject[] = [];
  private victoryFireworks: VictoryFireworks | null = null;

  private visualTrapsOverride: Set<RoadKey> | null = null;
  private deferredConversionVisuals = new Map<string, { wasAlerted: boolean }>();
  private deferredBirthCharIds = new Set<string>();

  private isDestroyed = false;

  constructor() {
    super({ key: 'BoardScene' });
  }

  init(data: { audio: AudioManager; hooks: SceneHooks }): void {
    this.audio = data.audio;
    this.hooks = data.hooks;
    this.isDestroyed = false;
    this.hoveredRoad = null;
    this.hoveredCharId = null;
    this.selectedAlienId = null;
    this.draggingAlienId = null;
    this.dragHoverRoom = null;
    this.dragPath = [];
    this.dragGhost = null;
    this.lastDragX = 0;
    this.lastDragPointerX = 0;
    this.lastDragPointerY = 0;
    this.visualTrapsOverride = null;
    this.deferredConversionVisuals.clear();
    this.deferredBirthCharIds.clear();
    this.resultVfxObjects = [];
  }

  preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_bg.png');
    this.load.spritesheet('humans_pastel', 'assets/sprites/humans_pastel.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('humans_alert', 'assets/sprites/humans_alert.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('aliens', 'assets/sprites/aliens.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    const fwCanvas = document.getElementById('victory-fireworks-canvas') as HTMLCanvasElement | null;
    this.victoryFireworks = new VictoryFireworks(fwCanvas);

    // 1. Background image + subtle twinkling star particles
    this.bgImage = this.add.image(w / 2, h / 2, 'space_bg').setDepth(0);
    this.fitBackground(w, h);
    this.createAmbientStars(w, h);

    // 2. Layered graphics
    this.boardGraphics = this.add.graphics().setDepth(2);
    this.trapGraphics = this.add.graphics().setDepth(3);
    this.routeGraphics = this.add.graphics().setDepth(4);
    this.tutorialGraphics = this.add.graphics().setDepth(11);
    this.effectGraphics = this.add.graphics().setDepth(12);

    // 3. Create room number labels & road click zones
    this.createBoardInteractiveElements();

    // 4. Drag pointer handlers on scene input
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on(
      'pointerdown',
      (_pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
        if (currentlyOver.length === 0 && (this.hoveredCharId !== null || this.hoveredRoad !== null)) {
          this.clearHoverTooltips();
        }
      },
    );
    this.scale.on('resize', this.handleResize, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.isDestroyed = true;
      this.scale.off('resize', this.handleResize, this);
      this.input.off('pointermove', this.handlePointerMove, this);
      this.input.off('pointerup', this.handlePointerUp, this);
      this.clearAllAnimations();
      this.victoryFireworks?.stop();
    });

    // 5. Initialize puzzle state on title screen (or start immediately if Start was clicked during preload)
    const initialMode: GameMode = this.pendingStartMode ?? this.currentMode;
    this.currentMode = initialMode;
    if (this.pendingStartMode === 'tutorial') {
      this.puzzleState = createTutorialStepState(0);
    } else {
      const normalMode = initialMode === 'survival' ? 'survival' : 'invasion';
      this.puzzleState = createInitialPuzzleState(
        this.pendingStartMode ? 'playing' : 'title',
        normalMode,
      );
    }
    const startedMode = this.pendingStartMode;
    this.pendingStartMode = null;
    this.hooks.onStateChanged(this.puzzleState);
    this.relayout(w, h);
    this.rebuildCharacterVisuals();
    this.redrawBoard();
    if (startedMode === 'invasion' || startedMode === 'survival') {
      this.hooks.onModeBanner(startedMode);
    }
  }

  private currentMode: GameMode = 'invasion';
  private lastNormalMode: 'invasion' | 'survival' = 'invasion';
  private pendingStartMode: GameMode | null = null;

  private getActiveRooms(): RoomId[] {
    return this.puzzleState?.activeRooms ?? ALL_ROOMS;
  }

  private getActiveRoads(): Array<[RoomId, RoomId]> {
    if (!this.puzzleState?.activeRooms) return ALL_ROADS;
    const roomSet = new Set<RoomId>(this.puzzleState.activeRooms);
    return ALL_ROADS.filter(([a, b]) => roomSet.has(a) && roomSet.has(b));
  }

  public startFromTitle(mode: GameMode = 'invasion'): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.play('click');
    this.currentMode = mode;
    if (mode === 'invasion' || mode === 'survival') {
      this.lastNormalMode = mode;
    }
    if (!this.puzzleState) {
      this.pendingStartMode = mode;
      return;
    }
    if (mode !== 'tutorial' && this.puzzleState.mode === mode && this.puzzleState.screen === 'title') {
      this.puzzleState.screen = 'playing';
      this.hooks.onStateChanged(this.puzzleState);
      this.relayout(this.scale.width, this.scale.height);
      this.layoutCharactersInstant();
      this.redrawBoard();
      this.hooks.onModeBanner(mode);
      return;
    }

    this.clearAllAnimations();
    this.hoveredRoad = null;
    this.hoveredCharId = null;
    this.selectedAlienId = null;
    this.cancelDrag();

    if (mode === 'tutorial') {
      this.puzzleState = createTutorialStepState(0);
    } else {
      this.puzzleState = createInitialPuzzleState('playing', mode);
    }
    this.hooks.onStateChanged(this.puzzleState);
    this.relayout(this.scale.width, this.scale.height);
    this.rebuildCharacterVisuals();
    this.redrawBoard();
    if (mode === 'invasion' || mode === 'survival') {
      this.hooks.onModeBanner(mode);
    }
  }

  public returnToTitle(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.clearAllAnimations();
    this.hoveredRoad = null;
    this.hoveredCharId = null;
    this.selectedAlienId = null;
    this.cancelDrag();

    this.currentMode = this.lastNormalMode;
    this.puzzleState = createInitialPuzzleState('title', this.lastNormalMode);
    this.hooks.onStateChanged(this.puzzleState);
    this.relayout(this.scale.width, this.scale.height);
    this.rebuildCharacterVisuals();
    this.redrawBoard();
  }

  public restartGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.clearAllAnimations();
    this.hoveredRoad = null;
    this.hoveredCharId = null;
    this.selectedAlienId = null;
    this.cancelDrag();

    if (this.currentMode === 'tutorial') {
      const stepIdx = this.puzzleState.tutorial?.stepIndex ?? 0;
      this.puzzleState = createTutorialStepState(stepIdx);
    } else {
      this.puzzleState = createInitialPuzzleState('playing', this.currentMode);
    }
    this.hooks.onStateChanged(this.puzzleState);
    this.relayout(this.scale.width, this.scale.height);
    this.rebuildCharacterVisuals();
    this.redrawBoard();
    if (this.currentMode === 'invasion' || this.currentMode === 'survival') {
      this.hooks.onModeBanner(this.currentMode);
    }
  }

  public advanceTutorialStep(): void {
    if (this.puzzleState.mode !== 'tutorial' || !this.puzzleState.tutorial) return;
    const nextIdx = this.puzzleState.tutorial.stepIndex + 1;
    if (nextIdx >= TUTORIAL_STEP_COUNT) return;

    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.clearAllAnimations();
    this.hoveredRoad = null;
    this.hoveredCharId = null;
    this.selectedAlienId = null;
    this.cancelDrag();

    this.puzzleState = createTutorialStepState(nextIdx);
    this.hooks.onStateChanged(this.puzzleState);
    this.relayout(this.scale.width, this.scale.height);
    this.rebuildCharacterVisuals();
    this.redrawBoard();
  }

  public triggerMovementPhase(): void {
    if (this.hooks.isRulesOpen()) return;
    if (this.puzzleState.screen !== 'playing' || this.puzzleState.phase !== 'thinking') return;
    if (this.puzzleState.mode === 'tutorial' && this.puzzleState.tutorial) {
      if (!this.puzzleState.tutorial.canStartMove || this.puzzleState.tutorial.stepCompleted) {
        return;
      }
    }

    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.cancelDrag();
    this.hoveredRoad = null;
    this.hoveredCharId = null;
    this.selectedAlienId = null;

    // Preserve pre-move trap visibility until each step places or triggers a trap
    this.visualTrapsOverride = new Set(this.puzzleState.traps);
    const plan = resolveMovementPhase(this.puzzleState);
    this.hooks.onStateChanged(this.puzzleState);
    this.redrawBoard(); // hides thinking speech bubbles & hover order

    this.playMovementAnimation(plan, () => {
      if (this.isDestroyed) return;
      this.visualTrapsOverride = null;
      this.redrawBoard();

      const preResultAlerted = new Map<string, boolean>();
      for (const ch of this.puzzleState.characters) {
        if (ch.kind === 'human') {
          preResultAlerted.set(ch.id, ch.alerted);
        }
      }
      const result = evaluateResultPhase(this.puzzleState);
      this.deferredBirthCharIds.clear();
      for (const cid of result.bornCharIds) {
        this.deferredBirthCharIds.add(cid);
      }
      this.hooks.onStateChanged(this.getVisibleStateForUI());
      this.playResultAnimation(result, preResultAlerted);
    });
  }

  private clearAllAnimations(): void {
    for (const tw of this.activeTweens) {
      if (tw && tw.isPlaying()) tw.stop();
    }
    this.activeTweens = [];

    for (const tm of this.resultTimers) {
      tm.remove(false);
    }
    this.resultTimers = [];

    this.visualTrapsOverride = null;
    this.deferredConversionVisuals.clear();
    this.deferredBirthCharIds.clear();

    for (const obj of this.resultVfxObjects) {
      if (obj && obj.active) obj.destroy();
    }
    this.resultVfxObjects = [];

    this.victoryFireworks?.stop();

    if (this.celebrationTimer) {
      this.celebrationTimer.remove(false);
      this.celebrationTimer = null;
    }
    for (const obj of this.celebrationObjects) {
      obj.destroy();
    }
    this.celebrationObjects = [];

    for (const tag of this.roomStatusTags.values()) {
      tag.destroy();
    }
    this.roomStatusTags.clear();

    if (this.effectGraphics) {
      this.effectGraphics.clear();
    }
    if (this.trapGraphics) {
      this.trapGraphics.clear();
    }
    if (this.tutorialGraphics) {
      this.tutorialGraphics.clear();
    }
  }

  private fitBackground(w: number, h: number): void {
    if (!this.bgImage) return;
    const tex = this.bgImage.texture.getSourceImage() as HTMLImageElement;
    const tw = tex.width || 2048;
    const th = tex.height || 1024;
    const scale = Math.max(w / tw, h / th);
    this.bgImage.setPosition(w / 2, h / 2).setScale(scale);
  }

  private createAmbientStars(w: number, h: number): void {
    this.starDots.forEach((s) => s.obj.destroy());
    this.starDots = [];
    const palette = [0x6fffe9, 0xc77dff, 0xffffff, 0xffb3d9, 0xffe680];
    for (let i = 0; i < 44; i++) {
      const color = palette[i % palette.length];
      const x = Math.random() * w;
      const y = Math.random() * h;
      const isSparkle = i % 4 === 0;
      const shape: Phaser.GameObjects.Shape = isSparkle
        ? this.add.star(x, y, 4, 1.5, 4.2 + (i % 3) * 1.1, color, 0.48).setDepth(1)
        : this.add.circle(x, y, 1.0 + (i % 3) * 0.6, color, 0.35).setDepth(1);
      this.starDots.push({
        obj: shape,
        speed: 0.7 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: isSparkle ? 0.25 : 0.18,
        twinkleScale: isSparkle,
      });
    }
  }

  private createBoardInteractiveElements(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const id of ALL_ROOMS) {
      const lbl = this.add
        .text(0, 0, String(id), {
          fontFamily: DISPLAY_FONT_STACK,
          fontSize: '15px',
          color: '#a8fbff',
        })
        .setOrigin(0.5, 0.5)
        .setResolution(dpr)
        .setDepth(5);
      this.roomLabels.set(id, lbl);
    }

    for (const [a, b] of ALL_ROADS) {
      const key = roadKey(a, b);
      const zone = this.add
        .zone(0, 0, 48, 48)
        .setInteractive({ useHandCursor: true })
        .setDepth(6);

      zone.on('pointerover', () => {
        if (this.hooks.isRulesOpen()) return;
        this.hoveredRoad = key;
        this.redrawBoard();
      });

      zone.on('pointerout', () => {
        if (this.hoveredRoad === key) {
          this.hoveredRoad = null;
          this.redrawBoard();
        }
      });

      zone.on('pointerdown', () => {
        if (this.hooks.isRulesOpen()) return;
        if (this.draggingAlienId) return;
        if (this.puzzleState.screen !== 'playing' || this.puzzleState.phase !== 'thinking') return;

        if (this.puzzleState.mode === 'tutorial' && this.puzzleState.tutorial) {
          const tut = this.puzzleState.tutorial;
          if (!tut.allowRoadBlock || tut.stepCompleted) {
            this.audio.play('bonk');
            return;
          }
          if (tut.highlightRoad && key !== tut.highlightRoad && !this.puzzleState.blockedRoads.has(key)) {
            this.audio.play('bonk');
            this.hooks.onToast('光っている道をクリックしよう！');
            return;
          }
        }

        this.audio.unlockAndStartBgm();
        const res = toggleRoadBlock(this.puzzleState, key);
        if (res.ok) {
          if (res.blocked) {
            this.audio.play('block');
            this.pulseRoadEffect(key, 0xff4d6d);
          } else {
            this.audio.play('click');
            this.pulseRoadEffect(key, 0x5cf2e8);
          }
          refreshTutorialMeta(this.puzzleState);
          this.refreshCharacterIndicators();
          this.redrawBoard();
          this.hooks.onStateChanged(this.puzzleState);
        } else if (res.reason) {
          this.audio.play('bonk');
          this.hooks.onToast(res.reason);
        }
      });

      this.roadZones.set(key, zone);
    }

    // Reusable floating hover tooltip for interactive road buttons ('封鎖 -1' / '解除 +1')
    this.roadHoverTooltipBg = this.add.graphics();
    this.roadHoverTooltipText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_STACK,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5)
      .setResolution(dpr);
    this.roadHoverTooltip = this.add
      .container(0, 0, [this.roadHoverTooltipBg, this.roadHoverTooltipText])
      .setDepth(15)
      .setVisible(false);

    // Reusable floating hover tooltip for alerted humans (警戒モード)
    this.alertHoverTooltipBg = this.add.graphics();
    this.alertHoverTooltipText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_STACK,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffe6f0',
        align: 'center',
      })
      .setOrigin(0.5, 0.5)
      .setResolution(dpr);
    this.alertHoverTooltip = this.add
      .container(0, 0, [this.alertHoverTooltipBg, this.alertHoverTooltipText])
      .setDepth(17)
      .setVisible(false);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = gameSize.width;
    const h = gameSize.height;
    this.fitBackground(w, h);
    this.victoryFireworks?.resize();
    for (const s of this.starDots) {
      s.obj.setPosition(Math.random() * w, Math.random() * h);
    }
    this.relayout(w, h);
    this.layoutCharactersInstant();
    this.redrawBoard();
  }

  private getSafeInsets(
    w: number,
    h: number,
    cols: number,
    rows: number,
  ): { topSafe: number; bottomSafe: number; sideSafe: number } {
    const isTutorial = this.puzzleState?.mode === 'tutorial';
    if (w >= 960 && h >= 600) {
      return {
        topSafe: isTutorial ? 168 : 76,
        bottomSafe: 78,
        sideSafe: 24,
      };
    }

    const sideSafe = w < 500 ? 10 : 16;
    const uiLayer = document.getElementById('ui-layer');
    const uiVisible = Boolean(uiLayer && window.getComputedStyle(uiLayer).display !== 'none');

    const isPortraitPhone = w <= 680 && h > 500;
    let topSafe = isTutorial ? (isPortraitPhone ? 156 : 120) : isPortraitPhone ? 86 : 52;
    if (uiVisible) {
      const topStack = document.getElementById('top-stack');
      const rect = topStack?.getBoundingClientRect();
      if (rect && rect.height > 0) {
        topSafe = Math.max(topSafe * 0.6, Math.ceil(rect.bottom) + 10);
      }
    }

    let bottomSafe = 68;
    const actionsEl = document.getElementById('bottom-actions');
    const bottomHud = document.getElementById('bottom-hud');
    const actionsRect = uiVisible ? actionsEl?.getBoundingClientRect() : undefined;
    const bottomRect = uiVisible ? bottomHud?.getBoundingClientRect() : undefined;

    if (h < 540 && w >= 620) {
      // Short landscape phone: bottom-right CTA sits off to the right of the centered board
      const minimalBottom = 14;
      const availW = Math.max(240, w - sideSafe * 2);
      const availH = Math.max(160, h - topSafe - minimalBottom);
      const estBoardW =
        cols === 3 && rows === 3
          ? Math.min(availW, availH, 580)
          : (() => {
              const gapRatio = 0.34;
              const unitW = cols + (cols - 1) * gapRatio;
              const unitH = rows + (rows - 1) * gapRatio;
              const room = Math.max(68, Math.min(availW / unitW, availH / unitH, 168));
              return room * unitW;
            })();
      const boardRight = (w + estBoardW) / 2;
      const ctaLeft = actionsRect && actionsRect.width > 0 ? actionsRect.left : w - 140;
      if (boardRight <= ctaLeft - 14) {
        bottomSafe = minimalBottom;
      } else {
        bottomSafe =
          actionsRect && actionsRect.height > 0
            ? Math.max(54, h - Math.floor(actionsRect.top) + 10)
            : 60;
      }
    } else if (uiVisible) {
      const refTop =
        bottomRect && bottomRect.height > 0
          ? bottomRect.top
          : actionsRect && actionsRect.height > 0
            ? actionsRect.top
            : h - 60;
      bottomSafe = Math.max(62, h - Math.floor(refTop) + 10);
    }

    return { topSafe, bottomSafe, sideSafe };
  }

  private relayout(w: number, h: number): void {
    const activeRooms = this.getActiveRooms();
    const activeRoomSet = new Set<RoomId>(activeRooms);

    let minCol = 2;
    let maxCol = 0;
    let minRow = 2;
    let maxRow = 0;
    for (const id of activeRooms) {
      const { row, col } = roomToGrid(id);
      if (col < minCol) minCol = col;
      if (col > maxCol) maxCol = col;
      if (row < minRow) minRow = row;
      if (row > maxRow) maxRow = row;
    }
    const cols = Math.max(1, maxCol - minCol + 1);
    const rows = Math.max(1, maxRow - minRow + 1);

    const { topSafe, bottomSafe, sideSafe } = this.getSafeInsets(w, h, cols, rows);

    const availW = Math.max(240, w - sideSafe * 2);
    const availH = Math.max(150, h - topSafe - bottomSafe);

    const gapRatio = 0.34;
    const unitW = cols + (cols - 1) * gapRatio;
    const unitH = rows + (rows - 1) * gapRatio;

    if (activeRooms.length === ALL_ROOMS.length) {
      const boardSize = Math.min(availW, availH, 580);
      this.roomSize = boardSize * 0.272;
      this.roadGap = (boardSize - this.roomSize * 3) / 2;
    } else {
      const maxRoom = Math.min(availW / unitW, availH / unitH, 168);
      this.roomSize = Math.max(68, maxRoom);
      this.roadGap = this.roomSize * gapRatio;
    }

    const totalW = cols * this.roomSize + (cols - 1) * this.roadGap;
    const totalH = rows * this.roomSize + (rows - 1) * this.roadGap;
    const boardLeft = (w - totalW) / 2;
    const boardTop = topSafe + (availH - totalH) / 2;

    this.roomBounds.clear();
    const chipPad = Math.max(4, Math.round(this.roomSize * 0.045));
    for (const id of ALL_ROOMS) {
      const lbl = this.roomLabels.get(id);
      if (!activeRoomSet.has(id)) {
        if (lbl) lbl.setVisible(false);
        continue;
      }
      const { row, col } = roomToGrid(id);
      const left = boardLeft + (col - minCol) * (this.roomSize + this.roadGap);
      const top = boardTop + (row - minRow) * (this.roomSize + this.roadGap);
      const cx = left + this.roomSize / 2;
      const cy = top + this.roomSize / 2;
      this.roomBounds.set(id, { id, cx, cy, left, top, size: this.roomSize });

      if (lbl) {
        const chipSize = Math.max(20, this.roomSize * 0.175);
        const fontPx = Math.max(12, Math.round(this.roomSize * 0.125));
        lbl.setVisible(true);
        lbl.setFontSize(fontPx);
        lbl.setPosition(left + chipPad + chipSize / 2, top + chipPad + chipSize / 2);
      }
    }

    this.roadBounds.clear();
    const minHit = 44;
    for (const [a, b] of ALL_ROADS) {
      const key = roadKey(a, b);
      const zone = this.roadZones.get(key);
      if (!activeRoomSet.has(a) || !activeRoomSet.has(b)) {
        if (zone) zone.setVisible(false).disableInteractive();
        continue;
      }
      const ra = this.roomBounds.get(a)!;
      const rb = this.roomBounds.get(b)!;
      const horizontal = Math.abs(ra.cy - rb.cy) < 1;

      const x1 = horizontal ? ra.cx + this.roomSize / 2 : ra.cx;
      const y1 = horizontal ? ra.cy : ra.cy + this.roomSize / 2;
      const x2 = horizontal ? rb.cx - this.roomSize / 2 : rb.cx;
      const y2 = horizontal ? rb.cy : rb.cy - this.roomSize / 2;
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;

      const hitW = horizontal
        ? Math.max(minHit, this.roadGap + 12)
        : Math.max(minHit, this.roomSize * 0.58);
      const hitH = horizontal
        ? Math.max(minHit, this.roomSize * 0.58)
        : Math.max(minHit, this.roadGap + 12);

      this.roadBounds.set(key, {
        key,
        a,
        b,
        x1,
        y1,
        x2,
        y2,
        cx,
        cy,
        horizontal,
        hitW,
        hitH,
      });

      if (zone) {
        zone.setVisible(true).setInteractive({ useHandCursor: true });
        zone.setPosition(cx, cy).setSize(hitW, hitH);
      }
    }
  }

  private rebuildCharacterVisuals(): void {
    for (const vis of this.charVisuals.values()) {
      vis.container.destroy();
    }
    this.charVisuals.clear();

    for (const ch of this.puzzleState.characters) {
      this.createCharVisual(ch);
    }
    this.layoutCharactersInstant();
  }

  private getVisibleTraps(): ReadonlySet<RoadKey> {
    return this.visualTrapsOverride ?? this.puzzleState.traps;
  }

  private getCharTextureAndFrame(ch: CharacterState, variantIndex: number): { key: string; frame: number } {
    const deferred = this.deferredConversionVisuals.get(ch.id);
    if (deferred) {
      return {
        key: deferred.wasAlerted ? 'humans_alert' : 'humans_pastel',
        frame: variantIndex % 4,
      };
    }
    if (ch.kind === 'alien') {
      return { key: 'aliens', frame: variantIndex % 4 };
    }
    if (ch.alerted) {
      return { key: 'humans_alert', frame: variantIndex % 4 };
    }
    return { key: 'humans_pastel', frame: variantIndex % 4 };
  }

  private createCharVisual(ch: CharacterState): CharVisual {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const variantIndex = hashVariantIndex(ch.id);
    const { key: texKey, frame } = this.getCharTextureAndFrame(ch, variantIndex);

    const container = this.add.container(0, 0).setDepth(8);

    // Soft grounded oval shadow beneath character
    const shadow = this.add.ellipse(0, 18, 36, 12, 0x060418, 0.45);
    const sprite = this.add.image(0, 0, texKey, frame).setOrigin(0.5, 0.5);

    // Alerted '!' badge
    const alertBg = this.add
      .circle(0, 0, 10.5, 0xff3b7f, 1)
      .setStrokeStyle(2, 0xffffff, 0.96);
    const alertTxt = this.add
      .text(0, 0, '!', {
        fontFamily: DISPLAY_FONT_STACK,
        fontSize: '14px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5)
      .setResolution(dpr);
    const alertBadge = this.add.container(0, 0, [alertBg, alertTxt]).setVisible(false);

    // Target room speech bubble for humans
    const bubbleBg = this.add.graphics();
    const bubbleText = this.add
      .text(0, 0, '', {
        fontFamily: DISPLAY_FONT_STACK,
        fontSize: '14px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5)
      .setResolution(dpr);
    const bubble = this.add.container(0, 0, [bubbleBg, bubbleText]).setVisible(false);
    bubble.setData('bg', bubbleBg);

    // Hover-only action order badge for aliens
    const orderBg = this.add.graphics();
    orderBg.fillStyle(0x130e34, 0.96);
    orderBg.fillRoundedRect(-26, -12, 52, 23, 10);
    orderBg.lineStyle(2, 0xffe047, 1);
    orderBg.strokeRoundedRect(-26, -12, 52, 23, 10);
    const orderText = this.add
      .text(0, -0.5, '', {
        fontFamily: FONT_STACK,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffe047',
      })
      .setOrigin(0.5, 0.5)
      .setResolution(dpr);
    const orderBadge = this.add.container(0, 0, [orderBg, orderText]).setVisible(false);

    // Result phase status tag ('侵略中' / '誕生中') — strictly hidden unless Result Phase active on this char
    const statusBg = this.add.graphics();
    const statusText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_STACK,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5)
      .setResolution(dpr);
    const statusTag = this.add.container(0, 0, [statusBg, statusText]).setVisible(false);
    statusTag.setData('bg', statusBg);

    container.add([shadow, sprite, bubble, alertBadge, orderBadge, statusTag]);

    sprite.setInteractive({
      useHandCursor: true,
      hitArea: new Phaser.Geom.Rectangle(-16, -16, 288, 288),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    });

    sprite.on('pointerover', () => {
      if (this.hooks.isRulesOpen()) return;
      this.hoveredCharId = ch.id;
      this.refreshCharacterIndicators();
      this.redrawRoutes();
      this.updateAlertHoverTooltip();
    });

    sprite.on('pointerout', () => {
      if (this.hoveredCharId === ch.id) {
        this.hoveredCharId = null;
        this.refreshCharacterIndicators();
        this.redrawRoutes();
        this.updateAlertHoverTooltip();
      }
    });

    sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.hooks.isRulesOpen()) return;
      if (this.puzzleState.screen !== 'playing' || this.puzzleState.phase !== 'thinking') return;
      this.audio.unlockAndStartBgm();

      const liveChar = this.puzzleState.characters.find((c) => c.id === ch.id);
      if (!liveChar) return;

      const controllableKind = getControllableKind(this.puzzleState.mode);
      const allowDragInMode =
        this.puzzleState.mode === 'tutorial'
          ? Boolean(this.puzzleState.tutorial?.allowAlienDrag && !this.puzzleState.tutorial?.stepCompleted)
          : controllableKind !== null;

      if (allowDragInMode && controllableKind !== null && liveChar.kind === controllableKind) {
        this.selectedAlienId = liveChar.id;
        this.hoveredCharId = liveChar.id;
        this.refreshCharacterIndicators();
        this.redrawRoutes();

        const alreadyRedirected = liveChar.redirectedThisTurn;
        if (this.puzzleState.operationsUsed >= this.puzzleState.maxOperations && !alreadyRedirected) {
          this.audio.play('bonk');
          this.hooks.onToast(`操作回数が上限（${this.puzzleState.maxOperations}回）です`);
          return;
        }

        this.startAlienDrag(liveChar, pointer);
      } else {
        // Touch-friendly inspection for non-controllable characters
        this.hoveredCharId = liveChar.id;
        this.refreshCharacterIndicators();
        this.redrawRoutes();
        this.updateAlertHoverTooltip();
      }
    });

    const vis: CharVisual = {
      id: ch.id,
      variantIndex,
      container,
      shadow,
      sprite,
      alertBadge,
      bubble,
      bubbleText,
      orderBadge,
      orderText,
      statusTag,
      statusText,
      baseScale: 0.25,
      slotX: 0,
      slotY: 0,
      bobPhase: Math.random() * Math.PI * 2,
      isAnimating: false,
    };

    this.charVisuals.set(ch.id, vis);
    return vis;
  }

  private computeRoomSlot(
    roomId: RoomId,
    indexInRoom: number,
    totalInRoom: number,
  ): { x: number; y: number; scale: number } {
    const rb = this.roomBounds.get(roomId)!;
    const baseY = rb.cy + this.roomSize * 0.08;
    const s = this.roomSize;

    // Relative scale vs 256px sprite
    let targetPx = s * 0.49;
    let dx = 0;
    let dy = 0;

    if (totalInRoom === 1) {
      targetPx = s * 0.49;
      dx = 0;
      dy = 0;
    } else if (totalInRoom === 2) {
      targetPx = s * 0.38;
      dx = (indexInRoom === 0 ? -1 : 1) * s * 0.21;
      dy = 0;
    } else if (totalInRoom === 3) {
      targetPx = s * 0.32;
      if (indexInRoom === 0) {
        dx = -s * 0.21;
        dy = -s * 0.11;
      } else if (indexInRoom === 1) {
        dx = s * 0.21;
        dy = -s * 0.11;
      } else {
        dx = 0;
        dy = s * 0.18;
      }
    } else if (totalInRoom === 4) {
      targetPx = s * 0.28;
      const col = indexInRoom % 2;
      const row = Math.floor(indexInRoom / 2);
      dx = (col === 0 ? -1 : 1) * s * 0.2;
      dy = (row === 0 ? -1 : 1) * s * 0.16;
    } else {
      targetPx = s * 0.23;
      const cols = 3;
      const col = indexInRoom % cols;
      const row = Math.floor(indexInRoom / cols);
      dx = (col - 1) * s * 0.26;
      dy = (row - 0.5) * s * 0.25;
    }

    return {
      x: rb.cx + dx,
      y: baseY + dy,
      scale: targetPx / 256,
    };
  }

  private layoutCharactersInstant(): void {
    for (const room of ALL_ROOMS) {
      const chars = this.puzzleState.characters.filter(
        (c) => c.room === room && !this.deferredBirthCharIds.has(c.id),
      );
      chars.forEach((ch, idx) => {
        const vis = this.charVisuals.get(ch.id);
        if (!vis) return;
        const slot = this.computeRoomSlot(room, idx, chars.length);
        vis.slotX = slot.x;
        vis.slotY = slot.y;
        vis.baseScale = slot.scale;
        vis.isAnimating = false;
        vis.container.setPosition(slot.x, slot.y);
        vis.sprite.setScale(slot.scale).setPosition(0, 0).setAngle(0);
        vis.shadow.setPosition(0, slot.scale * 108).setScale(slot.scale * 3.1, slot.scale * 2.7);

        this.updateVisualAttachments(vis, ch, chars.length);
      });
    }
    this.refreshCharacterIndicators();
  }

  private updateVisualAttachments(vis: CharVisual, ch: CharacterState, totalInRoom = 1): void {
    const { key: texKey, frame } = this.getCharTextureAndFrame(ch, vis.variantIndex);
    if (vis.sprite.texture.key !== texKey || Number(vis.sprite.frame.name) !== frame) {
      vis.sprite.setTexture(texKey, frame);
    }

    const r = Math.max(16, vis.baseScale * 116);
    const uiScale = Phaser.Math.Clamp(this.roomSize / 120, 0.72, 1.02);
    const crowdScale = totalInRoom >= 3 ? 0.78 : totalInRoom === 2 ? 0.88 : 1.0;
    vis.alertBadge.setScale(uiScale * crowdScale).setPosition(-r * 0.9, -r * 0.86);
    vis.bubble.setScale(uiScale * crowdScale).setPosition(r * 0.88, -r * 0.92);
    const hasAlienBubble = ch.kind === 'alien' && ch.targetRoom !== null;
    vis.orderBadge
      .setScale(uiScale * crowdScale)
      .setPosition(hasAlienBubble ? -r * 0.82 : 0, hasAlienBubble ? -r * 1.24 : -r * 1.24);
    vis.statusTag.setScale(uiScale).setPosition(0, r * 0.92);

    if (ch.kind === 'alien') {
      vis.orderText.setText(`順:${ch.alienOrder}`);
    }
  }

  private renderDestinationBubble(
    vis: CharVisual,
    ch: CharacterState,
    destRoom: RoomId,
    isBreeding: boolean,
  ): void {
    const bg = vis.bubble.getData('bg') as Phaser.GameObjects.Graphics;
    bg.clear();

    if (ch.kind === 'alien') {
      const borderCol = 0x5cff2e;
      const arrowCol = 0xc8ff4d;

      // Soft neon-green outer glow
      bg.fillStyle(borderCol, 0.22);
      bg.fillRoundedRect(-26, -15, 52, 30, 11);

      // Crisp dark emerald-indigo interior
      bg.fillStyle(0x0d261c, 0.97);
      bg.fillRoundedRect(-23, -12, 46, 24, 9);
      bg.lineStyle(2, borderCol, 1);
      bg.strokeRoundedRect(-23, -12, 46, 24, 9);

      // Speech tail pointing toward the alien
      bg.fillStyle(0x0d261c, 0.97);
      bg.fillTriangle(-11, 11, -17, 17, -4, 11);
      bg.lineStyle(1.8, borderCol, 1);
      bg.lineBetween(-11, 11, -17, 17);
      bg.lineBetween(-17, 17, -4, 11);

      // Lime-gold right arrow "→"
      bg.lineStyle(2.4, arrowCol, 1);
      bg.lineBetween(-16, 0, -6.5, 0);
      bg.fillStyle(arrowCol, 1);
      bg.fillTriangle(-3, 0, -8.5, -4.5, -8.5, 4.5);

      // Mini room-chip frame around destination number
      bg.fillStyle(0x163d2b, 0.98);
      bg.fillRoundedRect(0, -9, 19, 18, 5);
      bg.lineStyle(1.4, borderCol, 0.9);
      bg.strokeRoundedRect(0, -9, 19, 18, 5);

      vis.bubbleText.setPosition(9.5, 0);
      vis.bubbleText.setFontSize(13);
      vis.bubbleText.setText(String(destRoom));
      vis.bubbleText.setColor('#d8ffba');
      return;
    }

    if (isBreeding) {
      // Breeding highlight: warm vivid gold + magenta glow so pairing humans stand out immediately
      bg.fillStyle(0xff55cc, 0.26);
      bg.fillRoundedRect(-28, -17, 56, 34, 13);
      bg.fillStyle(0xffd166, 0.24);
      bg.fillRoundedRect(-25, -14, 50, 28, 10);

      // Rich dark plum interior with vivid gold border
      bg.fillStyle(0x240c36, 0.98);
      bg.fillRoundedRect(-23, -12, 46, 24, 9);
      bg.lineStyle(2.2, 0xffd166, 1);
      bg.strokeRoundedRect(-23, -12, 46, 24, 9);

      // Speech tail
      bg.fillStyle(0x240c36, 0.98);
      bg.fillTriangle(-11, 11, -17, 17, -4, 11);
      bg.lineStyle(1.8, 0xffd166, 1);
      bg.lineBetween(-11, 11, -17, 17);
      bg.lineBetween(-17, 17, -4, 11);

      // Vivid magenta-pink right arrow "→"
      bg.lineStyle(2.4, 0xff66dd, 1);
      bg.lineBetween(-16, 0, -6.5, 0);
      bg.fillStyle(0xff66dd, 1);
      bg.fillTriangle(-3, 0, -8.5, -4.5, -8.5, 4.5);

      // Highlighted magenta-plum room-chip with bright gold border & vivid gold number
      bg.fillStyle(0x5a144d, 0.99);
      bg.fillRoundedRect(0, -9, 19, 18, 5);
      bg.lineStyle(1.6, 0xffe047, 1);
      bg.strokeRoundedRect(0, -9, 19, 18, 5);

      // Tiny crisp 4-point sparkle at top-right corner of the bubble to reinforce breeding cue
      this.drawStar(bg, 21, -11, 4, 4.8, 1.8, 0xff66dd, 0xffe84d);

      vis.bubbleText.setPosition(9.5, 0);
      vis.bubbleText.setFontSize(13);
      vis.bubbleText.setText(String(destRoom));
      vis.bubbleText.setColor('#ffe84d');
      return;
    }

    const borderCol = ch.alerted ? 0xff4d8d : 0x5cf2e8;
    const arrowCol = ch.alerted ? 0xffd166 : 0xffe047;

    // Soft subtle outer glow
    bg.fillStyle(borderCol, 0.16);
    bg.fillRoundedRect(-26, -15, 52, 30, 11);

    // Crisp dark-indigo speech bubble interior
    bg.fillStyle(0x130e36, 0.97);
    bg.fillRoundedRect(-23, -12, 46, 24, 9);
    bg.lineStyle(2, borderCol, 1);
    bg.strokeRoundedRect(-23, -12, 46, 24, 9);

    // Speech tail pointing toward the character
    bg.fillStyle(0x130e36, 0.97);
    bg.fillTriangle(-11, 11, -17, 17, -4, 11);
    bg.lineStyle(1.8, borderCol, 1);
    bg.lineBetween(-11, 11, -17, 17);
    bg.lineBetween(-17, 17, -4, 11);

    // Bold golden right-arrow "→" indicating next destination
    bg.lineStyle(2.4, arrowCol, 1);
    bg.lineBetween(-16, 0, -6.5, 0);
    bg.fillStyle(arrowCol, 1);
    bg.fillTriangle(-3, 0, -8.5, -4.5, -8.5, 4.5);

    // Mini room-chip frame around destination room number (matches room corner chips)
    bg.fillStyle(0x1d174d, 0.98);
    bg.fillRoundedRect(0, -9, 19, 18, 5);
    bg.lineStyle(1.3, borderCol, 0.85);
    bg.strokeRoundedRect(0, -9, 19, 18, 5);

    vis.bubbleText.setPosition(9.5, 0);
    vis.bubbleText.setFontSize(13);
    vis.bubbleText.setText(String(destRoom));
    vis.bubbleText.setColor(ch.alerted ? '#ffb3ce' : '#c4fff9');
  }

  private refreshCharacterIndicators(): void {
    const isThinking = this.puzzleState.phase === 'thinking';
    const prediction = isThinking ? predictThinkingTurn(this.puzzleState) : null;

    for (const ch of this.puzzleState.characters) {
      const vis = this.charVisuals.get(ch.id);
      if (!vis) continue;

      const deferred = this.deferredConversionVisuals.get(ch.id);
      const showAlert = deferred ? deferred.wasAlerted : (ch.kind === 'human' && ch.alerted);
      vis.alertBadge.setVisible(showAlert);

      if (isThinking && ch.kind === 'human' && ch.targetRoom !== null) {
        const effectiveDest = prediction?.humanEffectiveRooms.get(ch.id) ?? ch.targetRoom;
        const isBreeding = prediction?.breedingHumanIds.has(ch.id) ?? false;
        this.renderDestinationBubble(vis, ch, effectiveDest, isBreeding);
        vis.bubble.setVisible(true);
      } else if (isThinking && ch.kind === 'alien' && ch.targetRoom !== null) {
        this.renderDestinationBubble(vis, ch, ch.targetRoom, false);
        vis.bubble.setVisible(true);
      } else {
        vis.bubble.setVisible(false);
      }

      if (ch.kind === 'alien') {
        const r = Math.max(16, vis.baseScale * 116);
        const hasAlienBubble = ch.targetRoom !== null;
        vis.orderBadge.setPosition(
          hasAlienBubble ? -r * 0.82 : 0,
          -r * 1.24,
        );
      }

      const showAlienOrder =
        isThinking &&
        this.puzzleState.screen === 'playing' &&
        ch.kind === 'alien' &&
        (this.hoveredCharId === ch.id || this.draggingAlienId === ch.id);
      vis.orderBadge.setVisible(showAlienOrder);

      if (this.puzzleState.phase !== 'result') {
        vis.statusTag.setVisible(false);
      }
    }
  }

  private distToSegment(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): number {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const lenSq = vx * vx + vy * vy;
    if (lenSq < 0.0001) return Math.hypot(px - x1, py - y1);
    const t = Phaser.Math.Clamp(((px - x1) * vx + (py - y1) * vy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
  }

  private startAlienDrag(unit: CharacterState, pointer: Phaser.Input.Pointer): void {
    this.draggingAlienId = unit.id;
    this.dragPath = [unit.room];
    this.lastDragX = pointer.x;
    this.lastDragPointerX = pointer.x;
    this.lastDragPointerY = pointer.y;
    this.audio.play('pickup');

    const vis = this.charVisuals.get(unit.id);
    const scale = vis ? vis.baseScale * 1.15 : 0.28;
    const { key: texKey, frame } = this.getCharTextureAndFrame(unit, vis ? vis.variantIndex : 0);
    if (vis) vis.sprite.setAlpha(0.4);

    this.dragGhost?.destroy();
    this.dragGhost = this.add
      .image(pointer.x, pointer.y, texKey, frame)
      .setScale(scale * 0.92, scale * 1.12)
      .setAlpha(0.95)
      .setDepth(20);

    this.updateDragHoverRoom(pointer.x, pointer.y);
    this.redrawBoard();
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingAlienId || !this.dragGhost) return;
    const dx = pointer.x - this.lastDragX;
    this.lastDragX = pointer.x;
    this.dragGhost.setPosition(pointer.x, pointer.y);
    // Cute jelly dangle tilt when dragging
    const targetAngle = Phaser.Math.Clamp(dx * 1.2, -16, 16);
    this.dragGhost.setAngle(Phaser.Math.Linear(this.dragGhost.angle, targetAngle, 0.35));
    this.updateDragHoverRoom(pointer.x, pointer.y);
    this.lastDragPointerX = pointer.x;
    this.lastDragPointerY = pointer.y;
    this.redrawBoard();
  }

  private updateDragHoverRoom(x: number, y: number): void {
    let found: RoomId | null = null;
    for (const rb of this.roomBounds.values()) {
      if (x >= rb.left && x <= rb.left + rb.size && y >= rb.top && y <= rb.top + rb.size) {
        found = rb.id;
        break;
      }
    }
    this.dragHoverRoom = found;

    if (found !== null && this.draggingAlienId) {
      const unit = this.puzzleState.characters.find((c) => c.id === this.draggingAlienId);
      if (unit) {
        const prevX = this.lastDragPointerX;
        const prevY = this.lastDragPointerY;
        this.dragPath = advanceDragPath(this.dragPath, found, unit.room, (roomId) => {
          const rb = this.roomBounds.get(roomId);
          if (!rb) return Number.MAX_SAFE_INTEGER;
          return this.distToSegment(rb.cx, rb.cy, prevX, prevY, x, y);
        });
      }
    }
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingAlienId) return;
    const unitId = this.draggingAlienId;
    const draggedUnit = this.puzzleState.characters.find((c) => c.id === unitId);
    this.updateDragHoverRoom(pointer.x, pointer.y);
    const targetRoom = this.dragHoverRoom;
    const customRoute =
      this.dragPath.length >= 2 &&
      targetRoom !== null &&
      this.dragPath[this.dragPath.length - 1] === targetRoom
        ? [...this.dragPath]
        : undefined;

    this.cancelDrag();
    this.selectedAlienId = null;

    if (targetRoom !== null) {
      if (this.puzzleState.mode !== 'survival') {
        if (
          this.puzzleState.mode === 'tutorial' &&
          this.puzzleState.tutorial?.highlightRoom &&
          targetRoom !== this.puzzleState.tutorial.highlightRoom &&
          draggedUnit &&
          targetRoom !== draggedUnit.room
        ) {
          this.audio.play('bonk');
          this.hooks.onToast(`部屋${this.puzzleState.tutorial.highlightRoom}へドラッグしよう！`);
        } else {
          const res = redirectAlien(this.puzzleState, unitId, targetRoom, customRoute);
          if (res.ok) {
            if (res.opDelta !== undefined && res.opDelta < 0) {
              this.audio.play('click');
              this.pulseRoomEffect(targetRoom, 0x5cf2e8);
            } else {
              this.audio.play('redirect');
              this.pulseRoomEffect(targetRoom, 0x5cff2e);
            }
            const vis = this.charVisuals.get(unitId);
            if (vis) this.playJellyLandBounce(vis);
            refreshTutorialMeta(this.puzzleState);
            this.hooks.onStateChanged(this.puzzleState);
          } else if (res.reason) {
            this.audio.play('bonk');
            this.hooks.onToast(res.reason);
          }
        }
      }
      if (draggedUnit && targetRoom !== draggedUnit.room && this.hoveredCharId === unitId) {
        this.hoveredCharId = null;
      }
    } else if (this.hoveredCharId === unitId) {
      this.hoveredCharId = null;
    }

    this.refreshCharacterIndicators();
    this.redrawBoard();
  }

  private cancelDrag(): void {
    if (this.draggingAlienId) {
      const vis = this.charVisuals.get(this.draggingAlienId);
      if (vis) vis.sprite.setAlpha(1);
    }
    this.draggingAlienId = null;
    this.dragHoverRoom = null;
    this.dragPath = [];
    if (this.dragGhost) {
      this.dragGhost.destroy();
      this.dragGhost = null;
    }
  }

  private redrawBoard(): void {
    const g = this.boardGraphics;
    g.clear();

    const isThinking = this.puzzleState.phase === 'thinking';
    const isInteractiveThinking = isThinking && this.puzzleState.screen === 'playing';

    const draggingAlien = this.draggingAlienId
      ? this.puzzleState.characters.find((c) => c.id === this.draggingAlienId)
      : null;

    // 1. Draw Roads first (behind rooms) with tactile clickable switch buttons during thinking phase
    const visibleTraps = this.getVisibleTraps();
    for (const rb of this.roadBounds.values()) {
      const isBlocked = this.puzzleState.blockedRoads.has(rb.key);
      const hasTrap = visibleTraps.has(rb.key);
      const isHovered = this.hoveredRoad === rb.key && isInteractiveThinking && !this.draggingAlienId;

      const corridorThickness = Math.max(15, this.roomSize * 0.145);

      if (isBlocked) {
        // Soft coral-pink glow behind blocked corridor (with warm amber hint if also trapped)
        g.fillStyle(0xff4d8d, isHovered ? 0.28 : 0.18);
        if (rb.horizontal) {
          g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.85, rb.x2 - rb.x1 + 4, corridorThickness * 1.7);
        } else {
          g.fillRect(rb.cx - corridorThickness * 0.85, rb.y1 - 2, corridorThickness * 1.7, rb.y2 - rb.y1 + 4);
        }

        // Blocked corridor bed
        g.fillStyle(0x36102b, 0.94);
        if (rb.horizontal) {
          g.fillRect(rb.x1 - 2, rb.cy - corridorThickness / 2, rb.x2 - rb.x1 + 4, corridorThickness);
        } else {
          g.fillRect(rb.cx - corridorThickness / 2, rb.y1 - 2, corridorThickness, rb.y2 - rb.y1 + 4);
        }

        // Coral-pink glowing rails (or golden-tinted when trapped)
        const railOffset = corridorThickness * 0.42;
        g.lineStyle(isHovered ? 2.5 : 2, isHovered ? 0xff82ae : hasTrap ? 0xffb703 : 0xff4d8d, 0.95);
        if (rb.horizontal) {
          g.lineBetween(rb.x1, rb.cy - railOffset, rb.x2, rb.cy - railOffset);
          g.lineBetween(rb.x1, rb.cy + railOffset, rb.x2, rb.cy + railOffset);
        } else {
          g.lineBetween(rb.cx - railOffset, rb.y1, rb.cx - railOffset, rb.y2);
          g.lineBetween(rb.cx + railOffset, rb.y1, rb.cx + railOffset, rb.y2);
        }

        // Tactile neon barrier button with X in center (hover highlights to show it can be canceled)
        const baseBr = Math.max(11, Math.min(this.roadGap * 0.34, this.roomSize * 0.105));
        const br = isHovered ? baseBr * 1.12 : baseBr;
        const liftY = isHovered ? -1 : 0;
        const cornerR = br * 0.58;

        // Outer halo
        g.fillStyle(isHovered ? 0x5cf2e8 : hasTrap ? 0xffe047 : 0xff4d8d, isHovered ? 0.32 : hasTrap ? 0.28 : 0.22);
        g.fillRoundedRect(rb.cx - br - 4, rb.cy + liftY - br - 4, (br + 4) * 2, (br + 4) * 2, cornerR + 3);

        // 3D button base/lip
        g.fillStyle(0x5c0e2e, 0.98);
        g.fillRoundedRect(rb.cx - br, rb.cy + liftY - br + 2.5, br * 2, br * 2, cornerR);

        // Button cap
        g.fillStyle(isHovered ? 0x3b1232 : 0x26091e, 0.98);
        g.fillRoundedRect(rb.cx - br, rb.cy + liftY - br, br * 2, br * 2, cornerR);

        // Subtle top bevel gleam
        g.lineStyle(1.2, 0xffffff, 0.25);
        g.lineBetween(rb.cx - br * 0.48, rb.cy + liftY - br + 2.5, rb.cx + br * 0.48, rb.cy + liftY - br + 2.5);

        // Border (gold, plus cyan outer highlight on hover to signal toggle/cancel)
        g.lineStyle(2.4, isHovered || hasTrap ? 0xffe047 : 0xffb703, 1);
        g.strokeRoundedRect(rb.cx - br, rb.cy + liftY - br, br * 2, br * 2, cornerR);
        if (isHovered) {
          g.lineStyle(1.6, 0x5cf2e8, 0.95);
          g.strokeRoundedRect(rb.cx - br - 2.5, rb.cy + liftY - br - 2.5, (br + 2.5) * 2, (br + 2.5) * 2, cornerR + 2);
        }

        // Crisp X glyph
        g.lineStyle(3.1, isHovered ? 0xffffff : 0xff5c8a, 1);
        const cr = br * 0.46;
        g.lineBetween(rb.cx - cr, rb.cy + liftY - cr, rb.cx + cr, rb.cy + liftY + cr);
        g.lineBetween(rb.cx - cr, rb.cy + liftY + cr, rb.cx + cr, rb.cy + liftY - cr);

        // If this blocked road ALSO has a mine, show a clear yellow mine badge right beside the X button
        if (hasTrap) {
          const badgeR = Math.max(7.5, br * 0.62);
          const bx = rb.cx + (rb.horizontal ? br * 0.85 : br * 1.15);
          const by = rb.cy + liftY + (rb.horizontal ? -br * 1.15 : -br * 0.85);
          g.fillStyle(0xffe047, 0.3);
          g.fillCircle(bx, by, badgeR * 1.45);
          g.fillStyle(0x281c04, 0.98);
          g.fillCircle(bx, by, badgeR);
          g.lineStyle(1.6, 0xffe047, 1);
          g.strokeCircle(bx, by, badgeR);
          this.drawMineIcon(g, bx, by, badgeR * 0.72);
        }
      } else {
        // Corridor glow (bright golden-yellow when trapped, soft purple+cyan when normal)
        if (hasTrap) {
          g.fillStyle(0xffe047, isHovered ? 0.34 : 0.24);
          if (rb.horizontal) {
            g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.92, rb.x2 - rb.x1 + 4, corridorThickness * 1.84);
          } else {
            g.fillRect(rb.cx - corridorThickness * 0.92, rb.y1 - 2, corridorThickness * 1.84, rb.y2 - rb.y1 + 4);
          }

          g.fillStyle(0xffb703, isHovered ? 0.3 : 0.18);
          if (rb.horizontal) {
            g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.62, rb.x2 - rb.x1 + 4, corridorThickness * 1.24);
          } else {
            g.fillRect(rb.cx - corridorThickness * 0.62, rb.y1 - 2, corridorThickness * 1.24, rb.y2 - rb.y1 + 4);
          }

          // Amber-gold corridor bed
          g.fillStyle(0x332406, 0.96);
          if (rb.horizontal) {
            g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.4, rb.x2 - rb.x1 + 4, corridorThickness * 0.8);
          } else {
            g.fillRect(rb.cx - corridorThickness * 0.4, rb.y1 - 2, corridorThickness * 0.8, rb.y2 - rb.y1 + 4);
          }

          // Twin glowing yellow rails
          const railOffset = corridorThickness * 0.4;
          g.lineStyle(isHovered ? 2.8 : 2.3, isHovered ? 0xffef7a : 0xffe047, 0.98);
          if (rb.horizontal) {
            g.lineBetween(rb.x1, rb.cy - railOffset, rb.x2, rb.cy - railOffset);
            g.lineBetween(rb.x1, rb.cy + railOffset, rb.x2, rb.cy + railOffset);
          } else {
            g.lineBetween(rb.cx - railOffset, rb.y1, rb.cx - railOffset, rb.y2);
            g.lineBetween(rb.cx + railOffset, rb.y1, rb.cx + railOffset, rb.y2);
          }

          // Subtle yellow hazard ticks along the corridor arms
          g.lineStyle(1.6, 0xffb703, 0.7);
          for (const frac of [0.22, 0.78]) {
            const hx = Phaser.Math.Linear(rb.x1, rb.x2, frac);
            const hy = Phaser.Math.Linear(rb.y1, rb.y2, frac);
            const tick = corridorThickness * 0.25;
            if (rb.horizontal) {
              g.lineBetween(hx, hy - tick, hx, hy + tick);
            } else {
              g.lineBetween(hx - tick, hy, hx + tick, hy);
            }
          }
        } else {
          // Soft purple + cyan outer aura
          g.fillStyle(0xa855f7, isHovered ? 0.24 : 0.11);
          if (rb.horizontal) {
            g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.82, rb.x2 - rb.x1 + 4, corridorThickness * 1.64);
          } else {
            g.fillRect(rb.cx - corridorThickness * 0.82, rb.y1 - 2, corridorThickness * 1.64, rb.y2 - rb.y1 + 4);
          }

          g.fillStyle(0x38e8ff, isHovered ? 0.24 : 0.08);
          if (rb.horizontal) {
            g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.56, rb.x2 - rb.x1 + 4, corridorThickness * 1.12);
          } else {
            g.fillRect(rb.cx - corridorThickness * 0.56, rb.y1 - 2, corridorThickness * 1.12, rb.y2 - rb.y1 + 4);
          }

          // Deep indigo-violet corridor bed
          g.fillStyle(0x16143c, 0.95);
          if (rb.horizontal) {
            g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.38, rb.x2 - rb.x1 + 4, corridorThickness * 0.76);
          } else {
            g.fillRect(rb.cx - corridorThickness * 0.38, rb.y1 - 2, corridorThickness * 0.76, rb.y2 - rb.y1 + 4);
          }

          // Twin neon cyan rails
          const lineCol = isHovered ? 0xff7aa8 : 0x48e5ff;
          g.lineStyle(isHovered ? 2.5 : 1.9, lineCol, isHovered ? 0.98 : 0.82);
          const railOffset = corridorThickness * 0.38;
          if (rb.horizontal) {
            g.lineBetween(rb.x1, rb.cy - railOffset, rb.x2, rb.cy - railOffset);
            g.lineBetween(rb.x1, rb.cy + railOffset, rb.x2, rb.cy + railOffset);
          } else {
            g.lineBetween(rb.cx - railOffset, rb.y1, rb.cx - railOffset, rb.y2);
            g.lineBetween(rb.cx + railOffset, rb.y1, rb.cx + railOffset, rb.y2);
          }
        }

        if (isThinking) {
          // Tactile 3D push-button switch in the center of the road so players immediately see it is clickable
          const baseBr = Math.max(10.5, Math.min(this.roadGap * 0.32, this.roomSize * 0.098));
          const br = isHovered ? baseBr * 1.13 : baseBr;
          const liftY = isHovered ? -1.2 : 0;
          const cornerR = br * 0.55;

          // Soft neon button glow (golden yellow if trapped)
          const haloCol = hasTrap ? 0xffe047 : isHovered ? 0xff5c8a : 0x38e8ff;
          g.fillStyle(haloCol, hasTrap ? (isHovered ? 0.44 : 0.34) : (isHovered ? 0.32 : 0.18));
          g.fillRoundedRect(rb.cx - br - 4, rb.cy + liftY - br - 4, (br + 4) * 2, (br + 4) * 2, cornerR + 3);

          // 3D raised keycap lip beneath button
          const lipCol = hasTrap ? (isHovered ? 0x8a3a08 : 0x855a00) : (isHovered ? 0x7a1640 : 0x0f5678);
          g.fillStyle(lipCol, 0.98);
          g.fillRoundedRect(rb.cx - br, rb.cy + liftY - br + 2.8, br * 2, br * 2, cornerR);

          // Button face
          const faceCol = hasTrap ? (isHovered ? 0x45220c : 0x332404) : (isHovered ? 0x3b1338 : 0x1d2966);
          g.fillStyle(faceCol, 0.98);
          g.fillRoundedRect(rb.cx - br, rb.cy + liftY - br, br * 2, br * 2, cornerR);

          // Top specular bevel highlight
          g.lineStyle(1.3, 0xffffff, isHovered ? 0.38 : 0.28);
          g.lineBetween(rb.cx - br * 0.48, rb.cy + liftY - br + 2.4, rb.cx + br * 0.48, rb.cy + liftY - br + 2.4);

          // Crisp neon button border
          const btnBorderCol = hasTrap ? (isHovered ? 0xff82ae : 0xffe047) : (isHovered ? 0xff7aa8 : 0x5cf2e8);
          g.lineStyle(hasTrap || isHovered ? 2.4 : 2, btnBorderCol, 1);
          g.strokeRoundedRect(rb.cx - br, rb.cy + liftY - br, br * 2, br * 2, cornerR);

          // Center icon:
          // - When trapped & idle: clear glowing yellow spiked mine icon right on the road button!
          // - When hovered: X preview (plus corner mine badge if trapped)
          // - When normal & idle: crisp retractable-gate bars
          if (isHovered) {
            if (hasTrap) {
              this.drawMineIcon(g, rb.cx, rb.cy + liftY, br * 0.56);
            }
            g.lineStyle(2.6, isHovered && hasTrap ? 0xff5c8a : 0xffd166, 0.96);
            const cr = br * 0.42;
            g.lineBetween(rb.cx - cr, rb.cy + liftY - cr, rb.cx + cr, rb.cy + liftY + cr);
            g.lineBetween(rb.cx - cr, rb.cy + liftY + cr, rb.cx + cr, rb.cy + liftY - cr);
          } else if (hasTrap) {
            this.drawMineIcon(g, rb.cx, rb.cy + liftY, br * 0.64);
          } else {
            g.lineStyle(2, 0x8ef9ff, 0.92);
            const barHalf = br * 0.36;
            const barSep = br * 0.24;
            if (rb.horizontal) {
              g.lineBetween(rb.cx - barSep, rb.cy + liftY - barHalf, rb.cx - barSep, rb.cy + liftY + barHalf);
              g.lineBetween(rb.cx + barSep, rb.cy + liftY - barHalf, rb.cx + barSep, rb.cy + liftY + barHalf);
            } else {
              g.lineBetween(rb.cx - barHalf, rb.cy + liftY - barSep, rb.cx + barHalf, rb.cy + liftY - barSep);
              g.lineBetween(rb.cx - barHalf, rb.cy + liftY + barSep, rb.cx + barHalf, rb.cy + liftY + barSep);
            }
          }
        } else if (hasTrap) {
          // During moving/result phases, show a prominent glowing yellow mine disc right at the road center
          const mineR = Math.max(8, Math.min(this.roadGap * 0.3, this.roomSize * 0.088));
          g.fillStyle(0xffe047, 0.32);
          g.fillCircle(rb.cx, rb.cy, mineR * 1.6);
          g.fillStyle(0x281c04, 0.97);
          g.fillCircle(rb.cx, rb.cy, mineR * 1.12);
          g.lineStyle(2, 0xffe047, 1);
          g.strokeCircle(rb.cx, rb.cy, mineR * 1.12);
          this.drawMineIcon(g, rb.cx, rb.cy, mineR * 0.72);
        } else {
          // Subtle stepping dots during movement/result phases
          g.fillStyle(0x8b5cf6, 0.32);
          for (const frac of [0.28, 0.5, 0.72]) {
            const dx = Phaser.Math.Linear(rb.x1, rb.x2, frac);
            const dy = Phaser.Math.Linear(rb.y1, rb.y2, frac);
            g.fillCircle(dx, dy, 2);
          }
        }
      }
    }

    // 2. Draw 9 Rooms with soft balanced purple & cyan neon glow
    for (const rb of this.roomBounds.values()) {
      const isDragTargetValid =
        draggingAlien !== undefined &&
        draggingAlien !== null &&
        rb.id !== draggingAlien.room &&
        this.dragHoverRoom === rb.id;
      const isOnDragPath =
        draggingAlien !== undefined &&
        draggingAlien !== null &&
        rb.id !== draggingAlien.room &&
        rb.id !== this.dragHoverRoom &&
        this.dragPath.includes(rb.id);
      const isDragCandidate =
        draggingAlien !== undefined && draggingAlien !== null && rb.id !== draggingAlien.room;
      const isRefundRoom =
        draggingAlien !== undefined &&
        draggingAlien !== null &&
        draggingAlien.redirectedThisTurn &&
        draggingAlien.initialTargetRoom === rb.id &&
        (this.dragHoverRoom === rb.id
          ? routesEqual(this.dragPath, draggingAlien.initialRoute)
          : isRoutePrefix(this.dragPath, draggingAlien.initialRoute));

      const rad = Math.round(Phaser.Math.Clamp(this.roomSize * 0.14, 12, 18));
      const isSurvivalDrag = this.puzzleState.mode === 'survival';
      const dragPrimaryCol = isSurvivalDrag ? 0xff5ca8 : 0x5cff2e;
      const dragPathCol = isSurvivalDrag ? 0xff77c8 : 0x6dff47;
      const dragCandCol = isSurvivalDrag ? 0xff85c0 : 0x8cff66;
      const dragRefundCol = isSurvivalDrag ? 0xffe047 : 0x5cf2e8;

      // Soft multi-layer outer neon glow (balanced so room numbers & bubbles stay super crisp)
      if (isDragTargetValid) {
        const hoverCol = isRefundRoom ? dragRefundCol : dragPrimaryCol;
        g.fillStyle(hoverCol, 0.14);
        g.fillRoundedRect(rb.left - 9, rb.top - 9, rb.size + 18, rb.size + 18, rad + 6);
        g.fillStyle(hoverCol, 0.22);
        g.fillRoundedRect(rb.left - 4, rb.top - 4, rb.size + 8, rb.size + 8, rad + 3);
      } else if (isOnDragPath) {
        g.fillStyle(dragPrimaryCol, 0.17);
        g.fillRoundedRect(rb.left - 6, rb.top - 6, rb.size + 12, rb.size + 12, rad + 4);
      } else if (isDragCandidate) {
        g.fillStyle(isRefundRoom ? dragRefundCol : dragPrimaryCol, isRefundRoom ? 0.14 : 0.09);
        g.fillRoundedRect(rb.left - 5, rb.top - 5, rb.size + 10, rb.size + 10, rad + 4);
      } else {
        // Outer soft purple halo
        g.fillStyle(0xa855f7, 0.09);
        g.fillRoundedRect(rb.left - 7, rb.top - 7, rb.size + 14, rb.size + 14, rad + 5);
        // Inner soft cyan halo
        g.fillStyle(0x38e8ff, 0.1);
        g.fillRoundedRect(rb.left - 3, rb.top - 3, rb.size + 6, rb.size + 6, rad + 2);
      }

      // Chamber background (deep navy-indigo with warm violet tint)
      g.fillStyle(0x15143a, 0.94);
      g.fillRoundedRect(rb.left, rb.top, rb.size, rb.size, rad);

      // Subtle inner floor deck pad
      const deckPad = Math.max(5, Math.round(this.roomSize * 0.055));
      g.fillStyle(0x1d1a4d, 0.55);
      g.fillRoundedRect(
        rb.left + deckPad,
        rb.top + deckPad,
        rb.size - deckPad * 2,
        rb.size - deckPad * 2,
        Math.max(6, rad - 5),
      );
      g.lineStyle(1.2, 0x5c4bb8, 0.45);
      g.strokeRoundedRect(
        rb.left + deckPad,
        rb.top + deckPad,
        rb.size - deckPad * 2,
        rb.size - deckPad * 2,
        Math.max(6, rad - 5),
      );

      // Tiny cute neon corner rivets in bottom corners
      const rivetInset = Math.max(9, Math.round(this.roomSize * 0.095));
      g.fillStyle(0xb97cff, 0.42);
      g.fillCircle(rb.left + rivetInset, rb.top + rb.size - rivetInset, 2);
      g.fillCircle(rb.left + rb.size - rivetInset, rb.top + rb.size - rivetInset, 2);

      // Outer soft purple rim + crisp cyan neon border
      if (!isDragTargetValid && !isDragCandidate) {
        g.lineStyle(3.2, 0xa855f7, 0.25);
        g.strokeRoundedRect(rb.left - 1, rb.top - 1, rb.size + 2, rb.size + 2, rad + 1);
      }
      const borderCol = isDragTargetValid
        ? isRefundRoom
          ? dragRefundCol
          : dragPrimaryCol
        : isOnDragPath
          ? dragPathCol
          : isDragCandidate
            ? isRefundRoom
              ? dragRefundCol
              : dragCandCol
            : 0x45e8ff;
      const borderAlpha = isDragTargetValid ? 1 : isOnDragPath ? 0.95 : isDragCandidate ? 0.82 : 0.85;
      g.lineStyle(isDragTargetValid ? 3.2 : isOnDragPath ? 2.6 : 2.2, borderCol, borderAlpha);
      g.strokeRoundedRect(rb.left, rb.top, rb.size, rb.size, rad);

      // Room number corner chip (crisp, high-contrast pill)
      const chipPad = Math.max(4, Math.round(this.roomSize * 0.045));
      const chipSize = Math.max(20, this.roomSize * 0.175);
      const chipRad = Math.max(6, Math.round(chipSize * 0.35));
      g.fillStyle(0x1b1548, 0.97);
      g.fillRoundedRect(rb.left + chipPad, rb.top + chipPad, chipSize, chipSize, chipRad);
      g.lineStyle(1.5, 0x7ef3ff, 0.75);
      g.strokeRoundedRect(rb.left + chipPad, rb.top + chipPad, chipSize, chipSize, chipRad);
    }

    this.updateRoadHoverTooltip();
    this.updateAlertHoverTooltip();
    this.redrawRoutes();
  }

  public clearHoverTooltips(): void {
    this.hoveredRoad = null;
    this.hoveredCharId = null;
    if (this.roadHoverTooltip) this.roadHoverTooltip.setVisible(false);
    if (this.alertHoverTooltip) this.alertHoverTooltip.setVisible(false);
    this.refreshCharacterIndicators();
    this.redrawRoutes();
  }

  private updateAlertHoverTooltip(): void {
    if (!this.alertHoverTooltip) return;
    const show =
      this.hoveredCharId !== null &&
      this.puzzleState.screen === 'playing' &&
      this.puzzleState.phase === 'thinking' &&
      !this.draggingAlienId &&
      !this.hooks.isRulesOpen();

    if (!show || !this.hoveredCharId) {
      this.alertHoverTooltip.setVisible(false);
      return;
    }

    const ch = this.puzzleState.characters.find((c) => c.id === this.hoveredCharId);
    const vis = this.charVisuals.get(this.hoveredCharId);
    if (!ch || ch.kind !== 'human' || !ch.alerted || !vis) {
      this.alertHoverTooltip.setVisible(false);
      return;
    }

    const label = '警戒モード：一番最初に通った道に地雷を仕掛けます';
    const maxWrapW = Math.max(200, this.scale.width - 48);
    this.alertHoverTooltipText.setWordWrapWidth(maxWrapW, true);
    this.alertHoverTooltipText.setText(label);

    const padX = 12;
    const padY = 7;
    const w = Math.ceil(this.alertHoverTooltipText.width) + padX * 2;
    const h = Math.ceil(this.alertHoverTooltipText.height) + padY * 2;

    this.alertHoverTooltipBg.clear();
    // Subtle neon pink outer glow
    this.alertHoverTooltipBg.fillStyle(0xff4d8d, 0.22);
    this.alertHoverTooltipBg.fillRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 12);
    // Crisp dark plum backing
    this.alertHoverTooltipBg.fillStyle(0x1b0b2e, 0.96);
    this.alertHoverTooltipBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    // Neon pink border
    this.alertHoverTooltipBg.lineStyle(1.8, 0xff4d8d, 0.98);
    this.alertHoverTooltipBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

    const r = Math.max(16, vis.baseScale * 116);
    const { topSafe, bottomSafe, sideSafe } = this.getSafeInsets(this.scale.width, this.scale.height, 3, 3);
    const marginX = Math.max(12, sideSafe);

    // Prefer placing below the character so it never covers the sprite, '!' badge, or destination bubble
    let ty = vis.container.y + r + 14 + h / 2;
    if (ty + h / 2 > this.scale.height - bottomSafe) {
      ty = vis.container.y - r - 28 - h / 2;
    }
    ty = Phaser.Math.Clamp(ty, topSafe + h / 2, this.scale.height - bottomSafe - h / 2);
    const tx = Phaser.Math.Clamp(vis.container.x, marginX + w / 2, this.scale.width - marginX - w / 2);

    this.alertHoverTooltip.setPosition(tx, ty).setVisible(true);
  }

  private updateRoadHoverTooltip(): void {
    if (!this.roadHoverTooltip) return;
    const show =
      this.hoveredRoad !== null &&
      this.puzzleState.phase === 'thinking' &&
      this.puzzleState.screen === 'playing' &&
      !this.draggingAlienId;

    if (!show || !this.hoveredRoad) {
      this.roadHoverTooltip.setVisible(false);
      return;
    }

    const rb = this.roadBounds.get(this.hoveredRoad);
    if (!rb) {
      this.roadHoverTooltip.setVisible(false);
      return;
    }

    const isBlocked = this.puzzleState.blockedRoads.has(rb.key);
    const hasTrap = this.getVisibleTraps().has(rb.key);
    const baseLabel = isBlocked ? '解除 (+1)' : '封鎖 (-1)';
    const label = hasTrap ? `${baseLabel} ・ 地雷あり` : baseLabel;
    const borderCol = isBlocked ? 0x5cf2e8 : hasTrap ? 0xffe047 : 0xff5c8a;
    const textCol = isBlocked ? '#a8fff6' : hasTrap ? '#fff3a8' : '#ffd6e6';

    this.roadHoverTooltipText.setText(label).setColor(textCol);
    const padX = 8;
    const w = Math.max(62, Math.ceil(this.roadHoverTooltipText.width) + padX * 2);
    const h = 21;

    this.roadHoverTooltipBg.clear();
    this.roadHoverTooltipBg.fillStyle(0x120d33, 0.96);
    this.roadHoverTooltipBg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.roadHoverTooltipBg.lineStyle(1.6, borderCol, 0.95);
    this.roadHoverTooltipBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);

    const offsetY = -Math.max(24, this.roomSize * 0.19);
    const { topSafe, bottomSafe, sideSafe } = this.getSafeInsets(this.scale.width, this.scale.height, 3, 3);
    const marginX = Math.max(10, sideSafe);
    const tx = Phaser.Math.Clamp(rb.cx, marginX + w / 2, this.scale.width - marginX - w / 2);
    const ty = Phaser.Math.Clamp(rb.cy + offsetY, topSafe + h / 2, this.scale.height - bottomSafe - h / 2);
    this.roadHoverTooltip.setPosition(tx, ty).setVisible(true);
  }

  private redrawRoutes(): void {
    const rg = this.routeGraphics;
    rg.clear();

    if (this.puzzleState.phase !== 'thinking') return;

    // 1. While dragging a controllable unit, display its dragged route (or current route while still in start room)
    if (this.draggingAlienId) {
      const unit = this.puzzleState.characters.find((c) => c.id === this.draggingAlienId);
      if (unit) {
        const isSurvival = this.puzzleState.mode === 'survival';
        const baseCol = isSurvival ? (unit.alerted ? 0xff4d8d : 0x00f5d4) : 0x39ff14;
        const refundCol = isSurvival ? 0xffe047 : 0x5cf2e8;
        if (this.dragPath.length >= 2) {
          const isRefundPreview =
            unit.redirectedThisTurn &&
            this.dragHoverRoom === unit.initialTargetRoom &&
            routesEqual(this.dragPath, unit.initialRoute);
          const previewColor = isRefundPreview ? refundCol : baseCol;
          this.drawRoutePath(rg, this.dragPath, previewColor, 0.96, 4, 0);
        } else if (unit.route.length >= 2) {
          this.drawRoutePath(rg, unit.route, baseCol, 0.85, 3.4, 0);
        }
      }
      return;
    }

    // 2. Only display the predicted movement route for the character currently hovered by the cursor
    if (!this.hoveredCharId) return;
    const ch = this.puzzleState.characters.find((c) => c.id === this.hoveredCharId);
    if (!ch || ch.route.length < 2) return;

    if (ch.kind === 'human') {
      const col = ch.alerted ? 0xff2a6d : 0x00f5d4;
      const { reachableRoute, blockedTail, effectiveRoom } = getEffectiveHumanRoute(
        ch,
        this.puzzleState.blockedRoads,
      );
      if (blockedTail.length >= 2) {
        this.drawRoutePath(rg, blockedTail, col, 0.24, 2.4, 0);
      }
      if (reachableRoute.length >= 2) {
        this.drawRoutePath(rg, reachableRoute, col, 0.94, 3.4, 0);
      } else {
        const stayRb = this.roomBounds.get(effectiveRoom);
        if (stayRb) {
          rg.fillStyle(col, 0.94);
          rg.fillCircle(stayRb.cx, stayRb.cy, 5.5);
        }
      }
    } else {
      this.drawRoutePath(rg, ch.route, 0x39ff14, 0.95, 3.6, 0);
    }
  }

  private drawRoutePath(
    g: Phaser.GameObjects.Graphics,
    route: RoomId[],
    color: number,
    alpha: number,
    lineWidth: number,
    offset: number,
  ): void {
    if (route.length < 2) return;
    g.lineStyle(lineWidth, color, alpha);

    for (let i = 0; i < route.length - 1; i++) {
      const r1 = this.roomBounds.get(route[i]);
      const r2 = this.roomBounds.get(route[i + 1]);
      if (!r1 || !r2) continue;

      const horizontal = Math.abs(r1.cy - r2.cy) < 1;
      const ox = horizontal ? 0 : offset;
      const oy = horizontal ? offset : 0;

      const x1 = r1.cx + ox;
      const y1 = r1.cy + oy;
      const x2 = r2.cx + ox;
      const y2 = r2.cy + oy;

      this.drawDashedLine(g, x1, y1, x2, y2, 8, 6);

      // Arrowhead near segment end
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const ax = x1 + (x2 - x1) * 0.62;
      const ay = y1 + (y2 - y1) * 0.62;
      const ah = Math.max(6, lineWidth * 2.4);
      g.fillStyle(color, alpha);
      g.fillTriangle(
        ax + Math.cos(angle) * ah,
        ay + Math.sin(angle) * ah,
        ax + Math.cos(angle + 2.4) * ah * 0.75,
        ay + Math.sin(angle + 2.4) * ah * 0.75,
        ax + Math.cos(angle - 2.4) * ah * 0.75,
        ay + Math.sin(angle - 2.4) * ah * 0.75,
      );
    }

    // Target marker circle at destination room
    const dest = this.roomBounds.get(route[route.length - 1]);
    if (dest) {
      const ox = offset;
      const oy = offset;
      g.fillStyle(color, alpha);
      g.fillCircle(dest.cx + ox, dest.cy + oy, Math.max(4, lineWidth * 1.4));
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dashLen: number,
    gapLen: number,
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const ux = dx / dist;
    const uy = dy / dist;
    let pos = 0;
    while (pos < dist) {
      const end = Math.min(pos + dashLen, dist);
      g.lineBetween(x1 + ux * pos, y1 + uy * pos, x1 + ux * end, y1 + uy * end);
      pos += dashLen + gapLen;
    }
  }

  private drawStar(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    points: number,
    outerR: number,
    innerR: number,
    fillCol: number,
    strokeCol: number,
  ): void {
    const coords: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / points - Math.PI / 2;
      coords.push(new Phaser.Math.Vector2(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r));
    }
    g.fillStyle(fillCol, 1);
    g.fillPoints(coords, true);
    g.lineStyle(1.5, strokeCol, 0.9);
    g.strokePoints(coords, true);
  }

  private drawMineIcon(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
  ): void {
    // 8 radial neon-yellow spikes
    const spikeStroke = Math.max(1.6, r * 0.24);
    g.lineStyle(spikeStroke, 0xffe047, 1);
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      g.lineBetween(
        cx + Math.cos(angle) * (r * 0.48),
        cy + Math.sin(angle) * (r * 0.48),
        cx + Math.cos(angle) * (r * 1.16),
        cy + Math.sin(angle) * (r * 1.16),
      );
    }

    // Crisp golden-amber mine sphere with bright yellow rim
    g.fillStyle(0xffb703, 1);
    g.fillCircle(cx, cy, r * 0.68);
    g.lineStyle(Math.max(1.2, r * 0.16), 0xfff59d, 0.98);
    g.strokeCircle(cx, cy, r * 0.68);

    // High-contrast dark core with glowing center hazard eye
    g.fillStyle(0x241602, 0.96);
    g.fillCircle(cx, cy, r * 0.34);
    g.fillStyle(0xffe047, 1);
    g.fillCircle(cx, cy, r * 0.18);

    // Specular highlight dot
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(cx - r * 0.24, cy - r * 0.24, Math.max(1.1, r * 0.12));
  }

  private pulseRoadEffect(key: RoadKey, color: number): void {
    const rb = this.roadBounds.get(key);
    if (!rb) return;
    const ring = this.add.circle(rb.cx, rb.cy, 8, color, 0.55).setDepth(14);
    const tw = this.tweens.add({
      targets: ring,
      radius: 30,
      alpha: 0,
      duration: 320,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
    this.activeTweens.push(tw);
  }

  private pulseRoomEffect(room: RoomId, color: number): void {
    const rb = this.roomBounds.get(room);
    if (!rb) return;
    const ring = this.add
      .rectangle(rb.cx, rb.cy, rb.size, rb.size)
      .setStrokeStyle(4, color, 0.9)
      .setDepth(14);
    const tw = this.tweens.add({
      targets: ring,
      scaleX: 1.12,
      scaleY: 1.12,
      alpha: 0,
      duration: 360,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
    this.activeTweens.push(tw);
  }

  private spawnHopSparkles(x: number, y: number, color: number): void {
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI * 2 * i) / 4 + Math.random() * 0.7;
      const dist = 10 + Math.random() * 10;
      const dot = this.add.circle(x, y + 10, 2.5 + Math.random() * 1.5, color, 0.85).setDepth(7);
      const tw = this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * dist,
        y: y + 10 + Math.sin(angle) * dist * 0.55,
        scale: 0.1,
        alpha: 0,
        duration: 240,
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
      this.activeTweens.push(tw);
    }
  }

  private playJellyLandBounce(vis: CharVisual, onDone?: () => void): void {
    vis.isAnimating = true;
    const base = vis.baseScale;
    const tw = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 260,
      onUpdate: (tween) => {
        if (!vis.sprite.active) return;
        const p = tween.getValue() ?? 0;
        // Damped spring oscillation ("ぷるるん")
        const damp = Math.exp(-4.5 * p) * Math.cos(p * Math.PI * 2.5);
        const sx = base * (1 + 0.24 * damp);
        const sy = base * (1 - 0.22 * damp);
        vis.sprite.setScale(sx, sy);
        vis.sprite.setY(Math.max(0, 6 * damp));
      },
      onComplete: () => {
        vis.isAnimating = false;
        if (vis.sprite.active) {
          vis.sprite.setScale(vis.baseScale).setY(0).setAngle(0);
        }
        onDone?.();
      },
    });
    this.activeTweens.push(tw);
  }

  private playJellyHop(
    vis: CharVisual,
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    duration: number,
    sparkleColor: number,
    onComplete: () => void,
  ): void {
    vis.isAnimating = true;
    const base = vis.baseScale;
    const dirSign = endX === startX ? 0 : endX > startX ? 1 : -1;
    const arcHeight = Math.max(20, this.roomSize * 0.2);
    const baseShadowSX = base * 3.1;
    const baseShadowSY = base * 2.7;

    this.spawnHopSparkles(startX, startY, sparkleColor);

    const tw = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration,
      onUpdate: (tween) => {
        if (!vis.container.active || !vis.sprite.active) return;
        const t = tween.getValue() ?? 0;

        if (t < 0.16) {
          // Anticipation squash before leap
          const p = Math.sin((t / 0.16) * Math.PI * 0.5);
          vis.container.setPosition(startX, startY);
          vis.sprite.setScale(base * (1 + 0.24 * p), base * (1 - 0.22 * p));
          vis.sprite.setY(5 * p);
          vis.sprite.setAngle(-dirSign * 4 * p);
          vis.shadow.setScale(baseShadowSX * (1 + 0.14 * p), baseShadowSY * (1 + 0.1 * p));
        } else if (t < 0.86) {
          // Bouncy parabolic airborne leap with stretch + lean
          const u = (t - 0.16) / 0.7;
          const easeU = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          const arc = Math.sin(Math.PI * u) * arcHeight;
          vis.container.setPosition(
            Phaser.Math.Linear(startX, endX, easeU),
            Phaser.Math.Linear(startY, endY, easeU),
          );
          vis.sprite.setY(-arc);

          // Tall stretch near takeoff & landing, slightly rounder at apex
          const stretch = Math.abs(Math.cos(Math.PI * u)) * 0.22;
          vis.sprite.setScale(base * (1 - stretch * 0.75), base * (1 + stretch));
          vis.sprite.setAngle(dirSign * Math.sin(Math.PI * u) * 9);

          const heightFrac = Math.sin(Math.PI * u);
          vis.shadow.setScale(
            baseShadowSX * (1 - 0.34 * heightFrac),
            baseShadowSY * (1 - 0.34 * heightFrac),
          );
        } else {
          // Landing impact squash ("ぷるん")
          const v = (t - 0.86) / 0.14;
          const impact = Math.sin(v * Math.PI);
          vis.container.setPosition(endX, endY);
          vis.sprite.setY(4 * impact);
          vis.sprite.setScale(base * (1 + 0.26 * impact), base * (1 - 0.24 * impact));
          vis.sprite.setAngle(0);
          vis.shadow.setScale(baseShadowSX * (1 + 0.16 * impact), baseShadowSY * (1 + 0.1 * impact));
        }
      },
      onComplete: () => {
        if (vis.container.active && vis.sprite.active) {
          vis.container.setPosition(endX, endY);
          vis.sprite.setScale(base).setY(0).setAngle(0);
          vis.shadow.setScale(baseShadowSX, baseShadowSY);
          this.spawnHopSparkles(endX, endY, sparkleColor);
        }
        vis.isAnimating = false;
        onComplete();
      },
    });
    this.activeTweens.push(tw);
  }

  private playMovementAnimation(plan: MovementPlan, onComplete: () => void): void {
    this.refreshCharacterIndicators();
    this.updateAlertHoverTooltip();

    // Animate all Humans and Aliens simultaneously hop-by-hop for crisp, snappy tempo
    const maxHumanHops = plan.humanPlans.reduce((m, p) => Math.max(m, p.steps.length), 0);
    const maxAlienHops = plan.alienPlans.reduce((m, p) => Math.max(m, p.steps.length), 0);
    const maxHops = Math.max(maxHumanHops, maxAlienHops);

    const runSimultaneousHop = (hopIdx: number) => {
      if (this.isDestroyed) return;
      if (hopIdx >= maxHops) {
        // Hide any remaining alien order badges and settle final room slots smoothly before Result Phase
        for (const ap of plan.alienPlans) {
          const vis = this.charVisuals.get(ap.charId);
          if (vis) vis.orderBadge.setVisible(false);
        }
        this.layoutCharactersAnimated(() => {
          onComplete();
        });
        return;
      }

      const activeHumans = plan.humanPlans.filter((hp) => hopIdx < hp.steps.length);
      const activeAliens = plan.alienPlans.filter((ap) => hopIdx < ap.steps.length);
      const totalActive = activeHumans.length + activeAliens.length;

      if (totalActive === 0) {
        runSimultaneousHop(hopIdx + 1);
        return;
      }

      this.audio.play('hop');
      let finished = 0;
      const hopDuration = 300;
      const onActorDone = () => {
        finished++;
        if (finished >= totalActive) {
          runSimultaneousHop(hopIdx + 1);
        }
      };

      // 1. Launch all active human hops for this step
      for (const hp of activeHumans) {
        const step = hp.steps[hopIdx];
        const vis = this.charVisuals.get(hp.charId);
        const ch = this.puzzleState.characters.find((c) => c.id === hp.charId);
        const fromRb = this.roomBounds.get(step.from)!;
        const toRb = this.roomBounds.get(step.to)!;

        if (!vis) {
          onActorDone();
          continue;
        }

        const startX = vis.container.x;
        const startY = vis.container.y;

        if (step.blocked) {
          const road = this.roadBounds.get(roadKey(step.from, step.to))!;
          const bumpX = (startX + road.cx) / 2;
          const bumpY = (startY + road.cy) / 2;
          const base = vis.baseScale;
          vis.isAnimating = true;

          let bonked = false;
          const tw = this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: hopDuration,
            onUpdate: (tween) => {
              const t = tween.getValue() ?? 0;
              if (t < 0.44) {
                const p = t / 0.44;
                vis.container.setPosition(
                  Phaser.Math.Linear(startX, bumpX, p),
                  Phaser.Math.Linear(startY, bumpY, p),
                );
                vis.sprite.setY(-Math.sin(Math.PI * p) * 14);
                vis.sprite.setScale(base * (1 - 0.12 * p), base * (1 + 0.14 * p));
              } else {
                if (!bonked) {
                  bonked = true;
                  this.audio.play('bonk');
                  this.pulseRoadEffect(road.key, 0xffb703);
                  if (ch) {
                    const sheet = ch.alerted ? 'humans_alert' : 'humans_pastel';
                    vis.sprite.setTexture(sheet, 1);
                  }
                }
                const p = (t - 0.44) / 0.56;
                vis.container.setPosition(
                  Phaser.Math.Linear(bumpX, fromRb.cx, p),
                  Phaser.Math.Linear(bumpY, fromRb.cy + this.roomSize * 0.08, p),
                );
                vis.sprite.setY(-Math.sin(Math.PI * p) * 11);
                const squish = Math.exp(-5 * p) * Math.cos(p * Math.PI * 2);
                vis.sprite.setScale(base * (1 - 0.24 * squish), base * (1 + 0.26 * squish));
                vis.sprite.setAngle(12 * Math.sin(p * Math.PI * 2) * (1 - p));
              }
            },
            onComplete: () => {
              vis.isAnimating = false;
              if (ch) {
                const { key, frame } = this.getCharTextureAndFrame(ch, vis.variantIndex);
                vis.sprite.setTexture(key, frame);
              }
              vis.sprite.setScale(vis.baseScale).setY(0).setAngle(0);
              this.playJellyLandBounce(vis);
              onActorDone();
            },
          });
          this.activeTweens.push(tw);
        } else {
          const endX = toRb.cx;
          const endY = toRb.cy + this.roomSize * 0.08;
          const sparkleCol = ch?.alerted ? 0xff4d8d : 0x6fffe9;
          let placedTrapMidHop = false;
          if (step.placedTrapOn) {
            const trapKey = step.placedTrapOn;
            const tm = this.time.delayedCall(Math.round(hopDuration * 0.45), () => {
              if (this.isDestroyed || placedTrapMidHop) return;
              placedTrapMidHop = true;
              this.visualTrapsOverride?.add(trapKey);
              this.redrawBoard();
              this.pulseRoadEffect(trapKey, 0xffe047);
            });
            this.resultTimers.push(tm);
          }
          this.playJellyHop(vis, startX, startY, endX, endY, hopDuration, sparkleCol, () => {
            if (step.placedTrapOn && !placedTrapMidHop) {
              placedTrapMidHop = true;
              this.visualTrapsOverride?.add(step.placedTrapOn);
              this.redrawBoard();
              this.pulseRoadEffect(step.placedTrapOn, 0xffe047);
            }
            if (hopIdx + 1 >= hp.steps.length) {
              this.playJellyLandBounce(vis);
            }
            onActorDone();
          });
        }
      }

      // 2. Launch all active alien hops for the same step simultaneously
      for (const ap of activeAliens) {
        const step = ap.steps[hopIdx];
        const vis = this.charVisuals.get(ap.charId);
        if (!vis) {
          onActorDone();
          continue;
        }

        vis.orderBadge.setVisible(false);

        const fromRb = this.roomBounds.get(step.from)!;
        const toRb = this.roomBounds.get(step.to)!;
        const startX = vis.container.x;
        const startY = vis.container.y;

        if (step.blocked) {
          const road = this.roadBounds.get(roadKey(step.from, step.to))!;
          const bumpX = (startX + road.cx) / 2;
          const bumpY = (startY + road.cy) / 2;
          const base = vis.baseScale;
          vis.isAnimating = true;

          let bonked = false;
          const tw = this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: hopDuration,
            onUpdate: (tween) => {
              const t = tween.getValue() ?? 0;
              if (t < 0.44) {
                const p = t / 0.44;
                vis.container.setPosition(
                  Phaser.Math.Linear(startX, bumpX, p),
                  Phaser.Math.Linear(startY, bumpY, p),
                );
                vis.sprite.setY(-Math.sin(Math.PI * p) * 14);
                vis.sprite.setScale(base * (1 - 0.12 * p), base * (1 + 0.14 * p));
              } else {
                if (!bonked) {
                  bonked = true;
                  this.audio.play('bonk');
                  this.pulseRoadEffect(road.key, 0xffb703);
                  vis.sprite.setTexture('aliens', 1);
                }
                const p = (t - 0.44) / 0.56;
                vis.container.setPosition(
                  Phaser.Math.Linear(bumpX, fromRb.cx, p),
                  Phaser.Math.Linear(bumpY, fromRb.cy + this.roomSize * 0.08, p),
                );
                vis.sprite.setY(-Math.sin(Math.PI * p) * 11);
                const squish = Math.exp(-5 * p) * Math.cos(p * Math.PI * 2);
                vis.sprite.setScale(base * (1 - 0.24 * squish), base * (1 + 0.26 * squish));
                vis.sprite.setAngle(12 * Math.sin(p * Math.PI * 2) * (1 - p));
              }
            },
            onComplete: () => {
              vis.isAnimating = false;
              vis.sprite.setTexture('aliens', vis.variantIndex % 4);
              vis.sprite.setScale(vis.baseScale).setY(0).setAngle(0);
              this.playJellyLandBounce(vis);
              onActorDone();
            },
          });
          this.activeTweens.push(tw);
        } else if (step.triggeredTrapOn) {
          const triggeredKey = step.triggeredTrapOn;
          const road = this.roadBounds.get(triggeredKey)!;
          vis.isAnimating = true;
          vis.sprite.setTexture('aliens', 1);
          const tw = this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: 220,
            onUpdate: (tween) => {
              const t = tween.getValue() ?? 0;
              const arc = Math.sin(Math.PI * t) * 16;
              vis.container.setPosition(
                Phaser.Math.Linear(startX, road.cx, t),
                Phaser.Math.Linear(startY, road.cy, t),
              );
              vis.sprite.setY(-arc);
            },
            onComplete: () => {
              this.audio.play('trap');
              this.visualTrapsOverride?.delete(triggeredKey);
              this.spawnTrapBurst(road.cx, road.cy);
              this.redrawBoard();

              const vanishTw = this.tweens.add({
                targets: vis.container,
                scaleX: 0,
                scaleY: 0,
                angle: 360,
                alpha: 0,
                duration: 260,
                ease: 'Back.easeIn',
                onComplete: () => {
                  vis.container.destroy();
                  this.charVisuals.delete(ap.charId);
                  onActorDone();
                },
              });
              this.activeTweens.push(vanishTw);
            },
          });
          this.activeTweens.push(tw);
        } else {
          const endX = toRb.cx;
          const endY = toRb.cy + this.roomSize * 0.08;
          vis.sprite.setTexture('aliens', 3);
          this.playJellyHop(vis, startX, startY, endX, endY, hopDuration, 0x5cff2e, () => {
            if (hopIdx + 1 >= ap.steps.length) {
              vis.orderBadge.setVisible(false);
              vis.sprite.setTexture('aliens', vis.variantIndex % 4);
              this.playJellyLandBounce(vis);
            }
            onActorDone();
          });
        }
      }
    };

    runSimultaneousHop(0);
  }

  private layoutCharactersAnimated(onComplete: () => void): void {
    const moves: Array<{ vis: CharVisual; x: number; y: number; scale: number }> = [];
    for (const room of ALL_ROOMS) {
      const chars = this.puzzleState.characters.filter((c) => c.room === room);
      chars.forEach((ch, idx) => {
        const vis = this.charVisuals.get(ch.id);
        if (!vis) return;
        const slot = this.computeRoomSlot(room, idx, chars.length);
        vis.slotX = slot.x;
        vis.slotY = slot.y;
        vis.baseScale = slot.scale;
        moves.push({ vis, x: slot.x, y: slot.y, scale: slot.scale });
      });
    }

    if (moves.length === 0) {
      onComplete();
      return;
    }

    let done = 0;
    for (const m of moves) {
      const tw = this.tweens.add({
        targets: m.vis.container,
        x: m.x,
        y: m.y,
        duration: 180,
        ease: 'Quad.easeOut',
        onComplete: () => {
          m.vis.sprite.setScale(m.scale);
          m.vis.shadow.setPosition(0, m.scale * 108).setScale(m.scale * 3.1, m.scale * 2.7);
          done++;
          if (done >= moves.length) onComplete();
        },
      });
      this.activeTweens.push(tw);
    }
  }

  private spawnTrapBurst(x: number, y: number): void {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const dist = 26 + Math.random() * 20;
      const col = i % 2 === 0 ? 0xffe047 : 0xff77c8;
      const star = this.add.star(x, y, 5, 3, 7.5, col, 1).setDepth(16);
      const tw = this.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scale: 0.2,
        alpha: 0,
        rotation: Math.PI,
        duration: 440,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
      this.activeTweens.push(tw);
    }
  }

  private getVisibleStateForUI(): PuzzleState {
    if (this.deferredBirthCharIds.size === 0) {
      return this.puzzleState;
    }
    return {
      ...this.puzzleState,
      characters: this.puzzleState.characters.filter(
        (c) => !this.deferredBirthCharIds.has(c.id),
      ),
    };
  }

  private playResultAnimation(
    result: ResultOutcome,
    preResultAlerted: Map<string, boolean> = new Map(),
  ): void {
    const hasEvents =
      result.invadedRooms.length > 0 ||
      result.birthRooms.length > 0 ||
      result.newlyAlertedIds.length > 0;

    // Defer visual conversion for invaded humans until the end of the struggle animation
    this.deferredConversionVisuals.clear();
    for (const cid of result.convertedCharIds) {
      this.deferredConversionVisuals.set(cid, {
        wasAlerted: preResultAlerted.get(cid) ?? false,
      });
    }

    // Defer visual spawning of newborn 3rd humans until after the affectionate animation
    this.deferredBirthCharIds.clear();
    for (const cid of result.bornCharIds) {
      this.deferredBirthCharIds.add(cid);
    }

    const breedingHumanIds = new Set<string>();
    const birthRoomSet = new Set<RoomId>(result.birthRooms);
    for (const ch of this.puzzleState.characters) {
      if (ch.kind === 'human' && birthRoomSet.has(ch.room) && !this.deferredBirthCharIds.has(ch.id)) {
        breedingHumanIds.add(ch.id);
      }
    }

    // 1. Breeding setup: cute affectionate ("イチャつく") animation first, then 3rd human pops in!
    const affectionMs = 1500;
    if (result.birthRooms.length > 0) {
      result.birthRooms.forEach((room, idx) => {
        this.showRoomStatusTag(room, '誕生中', 0xff77cc, 0xffe6f7);
        this.playBreedingAffection(room, affectionMs, idx === 0);
      });
    }

    // 2. Invasion effects (~2.25s): struggle as human vs alien first, then transform with flash + pop!
    if (result.invadedRooms.length > 0) {
      const convertedSet = new Set(result.convertedCharIds);
      result.invadedRooms.forEach((room, idx) => {
        this.showRoomStatusTag(room, '侵略中', 0xff5ca8, 0xffe047);
        this.playInvasionStruggle(room, convertedSet, idx === 0);
      });
    }

    // 3. Newly alerted humans
    if (result.newlyAlertedIds.length > 0) {
      const alertDelay = result.invadedRooms.length > 0 ? 260 : 0;
      const tm = this.time.delayedCall(alertDelay, () => {
        if (this.isDestroyed) return;
        this.audio.play('alert');
        for (const cid of result.newlyAlertedIds) {
          const ch = this.puzzleState.characters.find((c) => c.id === cid);
          const vis = this.charVisuals.get(cid);
          if (ch && vis) {
            this.updateVisualAttachments(vis, ch);
            vis.alertBadge.setVisible(true);
            if (!breedingHumanIds.has(cid)) {
              vis.isAnimating = true;
              const tw = this.tweens.add({
                targets: vis.container,
                x: vis.slotX + 5,
                y: vis.slotY - 5,
                duration: 60,
                yoyo: true,
                repeat: 4,
                onComplete: () => {
                  vis.isAnimating = false;
                  vis.container.setPosition(vis.slotX, vis.slotY);
                  this.playJellyLandBounce(vis);
                },
              });
              this.activeTweens.push(tw);
            }
          }
        }
      });
      this.resultTimers.push(tm);
    }

    // Wait ~2.35s if birth occurred (1.5s affectionate + pop-in), ~2.25s for invasion, or short beat otherwise
    const holdMs =
      result.birthRooms.length > 0
        ? 2350
        : result.invadedRooms.length > 0
          ? 2250
          : hasEvents
            ? 900
            : 450;

    const endTm = this.time.delayedCall(holdMs, () => {
      if (this.isDestroyed) return;
      this.deferredConversionVisuals.clear();
      this.deferredBirthCharIds.clear();

      for (const obj of this.resultVfxObjects) {
        if (obj && obj.active) obj.destroy();
      }
      this.resultVfxObjects = [];

      // Cleanly clear all Result Phase tags ('侵略中' / '誕生中')
      for (const tag of this.roomStatusTags.values()) {
        tag.destroy();
      }
      this.roomStatusTags.clear();
      for (const vis of this.charVisuals.values()) {
        vis.statusTag.setVisible(false);
      }

      if (this.puzzleState.mode === 'tutorial') {
        if (prepareTutorialNextTurn(this.puzzleState)) {
          this.layoutCharactersInstant();
          this.redrawBoard();
          this.hooks.onStateChanged(this.puzzleState);
        } else {
          markTutorialStepCompleted(this.puzzleState);
          this.puzzleState.phase = 'thinking';
          this.audio.play('victory');
          this.layoutCharactersInstant();
          this.redrawBoard();
          this.hooks.onStateChanged(this.puzzleState);
        }
      } else if (result.outcome === 'victory') {
        this.puzzleState.screen = 'gameover';
        this.puzzleState.outcome = 'victory';
        this.audio.play('victory');
        this.startVictoryCelebration();
        this.hooks.onVictoryCleared(this.puzzleState.turn);
        this.hooks.onStateChanged(this.puzzleState);
      } else if (result.outcome === 'defeat') {
        this.puzzleState.screen = 'gameover';
        this.puzzleState.outcome = 'defeat';
        this.audio.play('gameover');
        this.hooks.onStateChanged(this.puzzleState);
      } else {
        this.puzzleState.turn += 1;
        this.puzzleState.phase = 'thinking';
        assignTurnDestinations(this.puzzleState);
        this.layoutCharactersInstant();
        this.redrawBoard();
        this.hooks.onStateChanged(this.puzzleState);
      }
    });
    this.resultTimers.push(endTm);
  }

  private drawHeart(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    size: number,
    fillCol: number,
    strokeCol = 0xffffff,
    alpha = 1,
  ): void {
    const pts: Phaser.Math.Vector2[] = [];
    const steps = 24;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push(new Phaser.Math.Vector2(cx + (hx / 16) * size, cy + (hy / 16) * size));
    }
    g.fillStyle(fillCol, alpha);
    g.fillPoints(pts, true);
    g.lineStyle(Math.max(1.2, size * 0.14), strokeCol, alpha * 0.92);
    g.strokePoints(pts, true);
    // Cute glossy highlight dot on upper-left lobe
    g.fillStyle(0xffffff, alpha * 0.78);
    g.fillCircle(cx - size * 0.36, cy - size * 0.28, Math.max(1.1, size * 0.14));
  }

  private spawnBreedingHeart(x: number, y: number, size: number, color: number, riseDist = 38): void {
    const heart = this.add.graphics().setPosition(x, y).setDepth(15).setScale(0.25);
    this.drawHeart(heart, 0, 0, size, color, 0xfff0fa, 1);
    this.resultVfxObjects.push(heart);

    const swayAmp = (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 5);
    const swayFreq = 2 + Math.random() * 1.5;
    const duration = 680 + Math.random() * 200;

    const tw = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration,
      onUpdate: (tween) => {
        if (this.isDestroyed || !heart.active) return;
        const p = tween.getValue() ?? 0;
        const easeOut = 1 - Math.pow(1 - p, 2);
        heart.setPosition(
          x + Math.sin(p * Math.PI * swayFreq) * swayAmp,
          y - easeOut * riseDist,
        );
        const popScale = p < 0.22 ? Phaser.Math.Linear(0.25, 1.15, p / 0.22) : Phaser.Math.Linear(1.15, 0.85, (p - 0.22) / 0.78);
        heart.setScale(popScale);
        heart.setAngle(Math.sin(p * Math.PI * 2) * 10);
        heart.setAlpha(p > 0.65 ? Math.max(0, 1 - (p - 0.65) / 0.35) : 1);
      },
      onComplete: () => {
        if (heart.active) heart.destroy();
      },
    });
    this.activeTweens.push(tw);
  }

  private spawnBirthSparkle(x: number, y: number, color: number, spread = 24): void {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const dist = 12 + Math.random() * spread;
    const star = this.add.star(x, y, 4, 2, 5.5, color, 1).setDepth(15).setScale(0.4);
    this.resultVfxObjects.push(star);

    const tw = this.tweens.add({
      targets: star,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist - 8,
      scale: 1.05,
      alpha: 0,
      rotation: Math.PI * 0.85,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (star.active) star.destroy();
      },
    });
    this.activeTweens.push(tw);
  }

  private spawnBirthPopVfx(x: number, y: number): void {
    const ring = this.add
      .circle(x, y, 10, 0xff77cc, 0.28)
      .setStrokeStyle(3, 0x5cf2e8, 0.98)
      .setDepth(15);
    this.resultVfxObjects.push(ring);

    const ringTw = this.tweens.add({
      targets: ring,
      scale: 2.9,
      alpha: 0,
      duration: 440,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (ring.active) ring.destroy();
      },
    });
    this.activeTweens.push(ringTw);

    const heartColors = [0xff66b8, 0xff8ad4, 0xffe047];
    for (let i = 0; i < 3; i++) {
      this.spawnBreedingHeart(
        x + (i - 1) * 12,
        y - 10 - (i % 2) * 6,
        7.5,
        heartColors[i % heartColors.length],
        34,
      );
    }

    const sparkColors = [0x5cf2e8, 0xff66b8, 0xffe047, 0xffffff];
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const dist = 20 + Math.random() * 14;
      const star = this.add.star(x, y, 4, 2.2, 5.8, sparkColors[i % sparkColors.length], 1).setDepth(16);
      this.resultVfxObjects.push(star);
      const tw = this.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scale: 0.2,
        alpha: 0,
        rotation: Math.PI,
        duration: 460,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          if (star.active) star.destroy();
        },
      });
      this.activeTweens.push(tw);
    }
  }

  private playBreedingAffection(room: RoomId, affectionMs: number, playAudio: boolean): void {
    const parentChars = this.puzzleState.characters
      .filter((c) => c.room === room && !this.deferredBirthCharIds.has(c.id))
      .sort((a, b) => {
        const va = this.charVisuals.get(a.id);
        const vb = this.charVisuals.get(b.id);
        return (va?.slotX ?? 0) - (vb?.slotX ?? 0);
      });

    const parentEntries = parentChars
      .map((ch) => ({ ch, vis: this.charVisuals.get(ch.id) }))
      .filter((e): e is { ch: CharacterState; vis: CharVisual } => Boolean(e.vis));

    const spawnAfterAffection = () => {
      if (this.isDestroyed) return;
      if (playAudio) {
        this.audio.play('birth');
      }

      // Reveal & create newborn human(s) in this room AFTER the affectionate animation finishes
      const bornInRoom = this.puzzleState.characters.filter(
        (c) => c.room === room && this.deferredBirthCharIds.has(c.id),
      );
      for (const newborn of bornInRoom) {
        this.deferredBirthCharIds.delete(newborn.id);
        if (!this.charVisuals.has(newborn.id)) {
          this.createCharVisual(newborn);
        }
      }

      const roomChars = this.puzzleState.characters.filter(
        (c) => c.room === room && !this.deferredBirthCharIds.has(c.id),
      );
      const bornSet = new Set(bornInRoom.map((c) => c.id));

      roomChars.forEach((ch, idx) => {
        const vis = this.charVisuals.get(ch.id);
        if (!vis) return;
        const slot = this.computeRoomSlot(room, idx, roomChars.length);
        vis.slotX = slot.x;
        vis.slotY = slot.y;
        vis.baseScale = slot.scale;
        this.updateVisualAttachments(vis, ch, roomChars.length);

        if (bornSet.has(ch.id)) {
          vis.isAnimating = true;
          vis.container.setPosition(slot.x, slot.y).setScale(0.06).setAlpha(0);
          vis.sprite.setScale(slot.scale).setPosition(0, 0).setAngle(0);
          vis.shadow.setPosition(0, slot.scale * 108).setScale(slot.scale * 3.1, slot.scale * 2.7);
          this.showCharStatusTag(vis, '誕生！', 0xff77cc);
          this.spawnBirthPopVfx(slot.x, slot.y);

          const popTw = this.tweens.add({
            targets: vis.container,
            scaleX: 1,
            scaleY: 1,
            alpha: 1,
            duration: 420,
            ease: 'Back.easeOut',
            onComplete: () => {
              vis.isAnimating = false;
              if (!this.isDestroyed && vis.sprite.active) {
                this.playJellyLandBounce(vis);
              }
            },
          });
          this.activeTweens.push(popTw);
        } else {
          vis.isAnimating = true;
          const settleTw = this.tweens.add({
            targets: vis.container,
            x: slot.x,
            y: slot.y,
            duration: 220,
            ease: 'Quad.easeOut',
            onComplete: () => {
              vis.isAnimating = false;
              if (!this.isDestroyed && vis.sprite.active) {
                vis.sprite.setScale(slot.scale).setPosition(0, 0).setAngle(0);
                vis.shadow.setPosition(0, slot.scale * 108).setScale(slot.scale * 3.1, slot.scale * 2.7);
              }
            },
          });
          this.activeTweens.push(settleTw);
        }
      });

      this.hooks.onStateChanged(this.getVisibleStateForUI());
    };

    if (parentEntries.length < 2) {
      const fallbackTm = this.time.delayedCall(affectionMs, spawnAfterAffection);
      this.resultTimers.push(fallbackTm);
      return;
    }

    const leftVis = parentEntries[0].vis;
    const rightVis = parentEntries[1].vis;
    leftVis.isAnimating = true;
    rightVis.isAnimating = true;

    const midX = (leftVis.slotX + rightVis.slotX) / 2;
    const midY = (leftVis.slotY + rightVis.slotY) / 2;
    const snuggleHalf = Math.max(this.roomSize * 0.115, 13);
    const heartHeadY = midY - Math.max(18, leftVis.baseScale * 90);

    // Warm rosy pink glow aura behind the couple
    const loveAura = this.add
      .circle(midX, midY, Math.max(18, this.roomSize * 0.24), 0xff66b8, 0.14)
      .setDepth(7);
    this.resultVfxObjects.push(loveAura);

    // Cute rosy cheek blush ovals on each parent human
    const makeBlushes = (vis: CharVisual) => {
      const cheekX = vis.baseScale * 24;
      const cheekY = -vis.baseScale * 44;
      const bw = Math.max(4, vis.baseScale * 18);
      const bh = Math.max(2.5, vis.baseScale * 10);
      const bLeft = this.add.ellipse(-cheekX, cheekY, bw, bh, 0xff6fa8, 0.72);
      const bRight = this.add.ellipse(cheekX, cheekY, bw, bh, 0xff6fa8, 0.72);
      vis.container.add([bLeft, bRight]);
      this.resultVfxObjects.push(bLeft, bRight);
      return { bLeft, bRight, cheekY };
    };

    const leftBlush = makeBlushes(leftVis);
    const rightBlush = makeBlushes(rightVis);

    const heartWavesFired = [false, false, false, false];
    const startLeftX = leftVis.slotX;
    const startRightX = rightVis.slotX;
    const targetLeftX = midX - snuggleHalf;
    const targetRightX = midX + snuggleHalf;

    const affectionTw = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: affectionMs,
      onUpdate: (tween) => {
        if (this.isDestroyed) return;
        const p = tween.getValue() ?? 0;

        let blendToSnuggle = 1;
        let nudgeOffset = 0;
        let tiltDeg = 0;
        let hopLeftY = 0;
        let hopRightY = 0;
        let squashL = 0;
        let squashR = 0;

        if (p < 0.28) {
          // Beat 0: Lean & hop closer together
          const u = p / 0.28;
          const easeU = 1 - Math.pow(1 - u, 2);
          blendToSnuggle = easeU;
          tiltDeg = 10 * easeU;
          hopLeftY = -Math.sin(Math.PI * u) * 7;
          hopRightY = -Math.sin(Math.PI * u) * 7;
          squashL = Math.sin(Math.PI * u) * -0.09;
          squashR = squashL;
        } else if (p < 0.72) {
          // Beat 1: Playful affectionate sway, nuzzle & happy alternating hops
          const u = (p - 0.28) / 0.44;
          const sway = Math.sin(u * Math.PI * 3);
          nudgeOffset = Math.max(0, sway) * 3.5;
          tiltDeg = 11 + sway * 4.5;
          hopLeftY = -Math.abs(Math.sin(u * Math.PI * 2)) * 5.5;
          hopRightY = -Math.abs(Math.cos(u * Math.PI * 2)) * 5.5;
          squashL = Math.sin(u * Math.PI * 4) * 0.08;
          squashR = -squashL;
        } else {
          // Beat 2: Joyful climax squeeze & happy bounce together
          const u = (p - 0.72) / 0.28;
          if (u < 0.35) {
            const k = u / 0.35;
            nudgeOffset = 3 * k;
            tiltDeg = 13 * (1 + 0.15 * k);
            squashL = 0.14 * k;
            squashR = 0.14 * k;
          } else {
            const k = (u - 0.35) / 0.65;
            nudgeOffset = 3 * (1 - k);
            tiltDeg = Phaser.Math.Linear(14, 4, k);
            const jump = Math.sin(Math.PI * k);
            hopLeftY = -jump * 10;
            hopRightY = -jump * 10;
            squashL = -0.12 * jump;
            squashR = -0.12 * jump;
          }
        }

        const lx = Phaser.Math.Linear(startLeftX, targetLeftX, blendToSnuggle) + nudgeOffset;
        const rx = Phaser.Math.Linear(startRightX, targetRightX, blendToSnuggle) - nudgeOffset;

        if (leftVis.container.active && leftVis.sprite.active) {
          leftVis.container.setPosition(lx, leftVis.slotY);
          leftVis.sprite.setY(hopLeftY);
          leftVis.sprite.setAngle(tiltDeg);
          leftVis.sprite.setScale(leftVis.baseScale * (1 + squashL), leftVis.baseScale * (1 - squashL));
          leftBlush.bLeft.setY(leftBlush.cheekY + hopLeftY);
          leftBlush.bRight.setY(leftBlush.cheekY + hopLeftY);
        }

        if (rightVis.container.active && rightVis.sprite.active) {
          rightVis.container.setPosition(rx, rightVis.slotY);
          rightVis.sprite.setY(hopRightY);
          rightVis.sprite.setAngle(-tiltDeg);
          rightVis.sprite.setScale(rightVis.baseScale * (1 + squashR), rightVis.baseScale * (1 - squashR));
          rightBlush.bLeft.setY(rightBlush.cheekY + hopRightY);
          rightBlush.bRight.setY(rightBlush.cheekY + hopRightY);
        }

        if (loveAura.active) {
          const pulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 5);
          loveAura.setAlpha(0.1 + 0.14 * pulse).setScale(0.92 + 0.16 * pulse);
        }

        // Spawn cute floating hearts & sparkles across 4 beats
        if (!heartWavesFired[0] && p >= 0.18) {
          heartWavesFired[0] = true;
          this.spawnBreedingHeart(midX, heartHeadY, 8.5, 0xff66b8, 36);
          this.spawnBirthSparkle(midX - 8, heartHeadY - 4, 0xffe047, 16);
        }
        if (!heartWavesFired[1] && p >= 0.42) {
          heartWavesFired[1] = true;
          this.spawnBreedingHeart(midX - 9, heartHeadY - 3, 7.5, 0xff4d8d, 40);
          this.spawnBreedingHeart(midX + 10, heartHeadY + 2, 6.8, 0xff8ad4, 34);
          this.spawnBirthSparkle(midX, heartHeadY - 6, 0xfff0fa, 18);
        }
        if (!heartWavesFired[2] && p >= 0.65) {
          heartWavesFired[2] = true;
          this.spawnBreedingHeart(midX + 6, heartHeadY - 4, 8.5, 0xff66b8, 42);
          this.spawnBirthSparkle(midX - 10, heartHeadY - 2, 0xffe047, 20);
          this.spawnBirthSparkle(midX + 12, heartHeadY - 8, 0x5cf2e8, 18);
        }
        if (!heartWavesFired[3] && p >= 0.88) {
          heartWavesFired[3] = true;
          this.spawnBreedingHeart(midX, heartHeadY - 6, 10.5, 0xff4d8d, 46);
          this.spawnBreedingHeart(midX - 14, heartHeadY, 6.5, 0xffe047, 34);
          this.spawnBreedingHeart(midX + 14, heartHeadY, 6.5, 0xff8ad4, 34);
        }
      },
      onComplete: () => {
        if (loveAura.active) loveAura.destroy();
        for (const b of [leftBlush.bLeft, leftBlush.bRight, rightBlush.bLeft, rightBlush.bRight]) {
          if (b.active) b.destroy();
        }
        for (const vis of [leftVis, rightVis]) {
          vis.isAnimating = false;
          if (vis.sprite.active) {
            vis.sprite.setY(0).setAngle(0).setScale(vis.baseScale);
          }
        }
        spawnAfterAffection();
      },
    });
    this.activeTweens.push(affectionTw);
  }

  private playInvasionStruggle(
    room: RoomId,
    convertedSet: ReadonlySet<string>,
    playAudio: boolean,
  ): void {
    const occupants = this.puzzleState.characters.filter((c) => c.room === room);
    const invaders = occupants.filter((c) => c.kind === 'alien' && !convertedSet.has(c.id));
    const targets = occupants.filter((c) => convertedSet.has(c.id));

    const invaderEntries = invaders
      .map((ch) => ({ ch, vis: this.charVisuals.get(ch.id) }))
      .filter((e): e is { ch: CharacterState; vis: CharVisual } => Boolean(e.vis));
    const targetEntries = targets
      .map((ch) => ({ ch, vis: this.charVisuals.get(ch.id) }))
      .filter((e): e is { ch: CharacterState; vis: CharVisual } => Boolean(e.vis));

    if (targetEntries.length === 0) return;

    // Show '侵略中' tag on the targets while keeping their human look during the scuffle
    for (const { vis } of targetEntries) {
      this.showCharStatusTag(vis, '侵略中', 0xff5ca8);
      vis.isAnimating = true;
    }
    for (const { vis } of invaderEntries) {
      vis.isAnimating = true;
    }

    const rb = this.roomBounds.get(room)!;
    const avgPos = (entries: Array<{ vis: CharVisual }>, fallbackX: number, fallbackY: number) => {
      if (entries.length === 0) return { x: fallbackX, y: fallbackY };
      let sx = 0;
      let sy = 0;
      for (const e of entries) {
        sx += e.vis.slotX;
        sy += e.vis.slotY;
      }
      return { x: sx / entries.length, y: sy / entries.length };
    };

    const invCenter = avgPos(invaderEntries, rb.cx - this.roomSize * 0.2, rb.cy + this.roomSize * 0.08);
    const tgtCenter = avgPos(targetEntries, rb.cx + this.roomSize * 0.2, rb.cy + this.roomSize * 0.08);
    const clashX = (invCenter.x + tgtCenter.x) / 2;
    const clashY = (invCenter.y + tgtCenter.y) / 2;

    const buildActorMotion = (
      entry: { ch: CharacterState; vis: CharVisual },
      oppCenter: { x: number; y: number },
      isInvader: boolean,
    ) => {
      const dx = oppCenter.x - entry.vis.slotX;
      const dy = oppCenter.y - entry.vis.slotY;
      const dist = Math.hypot(dx, dy);
      const ux = dist > 1 ? dx / dist : isInvader ? 1 : -1;
      const uy = dist > 1 ? dy / dist : 0;
      const lungeDist = Math.min(this.roomSize * 0.19, Math.max(12, dist * 0.48));
      const tiltSign = Math.abs(ux) > 0.2 ? Math.sign(ux) : isInvader ? 1 : -1;
      return { ...entry, ux, uy, lungeDist, tiltSign, isInvader };
    };

    const actors = [
      ...invaderEntries.map((e) => buildActorMotion(e, tgtCenter, true)),
      ...targetEntries.map((e) => buildActorMotion(e, invCenter, false)),
    ];

    const struggleMs = 1350;
    let firedBeats = 0;

    const struggleTw = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: struggleMs,
      onUpdate: (tween) => {
        if (this.isDestroyed) return;
        const p = tween.getValue() ?? 0;
        const totalBeats = 3;
        const beatFloat = Math.min(totalBeats - 0.0001, p * totalBeats);
        const beatIdx = Math.floor(beatFloat);
        const u = beatFloat - beatIdx;

        let forwardFrac = 0;
        let squash = 0;
        let tiltDeg = 0;
        let hopY = 0;

        if (u < 0.18) {
          // Anticipation pull-back
          const k = Math.sin((u / 0.18) * Math.PI * 0.5);
          forwardFrac = -0.26 * k;
          squash = 0.12 * k;
          tiltDeg = -7 * k;
        } else if (u < 0.34) {
          // Fast comical dash toward the middle
          const k = (u - 0.18) / 0.16;
          forwardFrac = Phaser.Math.Linear(-0.26, 1.0, k);
          squash = -0.14 * k;
          tiltDeg = 15 * k;
          hopY = -Math.sin(Math.PI * k) * 7;
        } else if (u < 0.72) {
          // Impact + rapid cartoon jostle & sparks
          if (firedBeats <= beatIdx) {
            firedBeats = beatIdx + 1;
            if (playAudio) {
              this.audio.play('bonk');
            }
            this.spawnInvasionClashVfx(clashX, clashY, beatIdx);
            for (const { ch, vis } of targetEntries) {
              const deferred = this.deferredConversionVisuals.get(ch.id);
              const sheet = deferred?.wasAlerted ? 'humans_alert' : 'humans_pastel';
              if (vis.sprite.active) {
                vis.sprite.setTexture(sheet, 1); // flustered / wincing human face
              }
            }
            for (const { vis } of invaderEntries) {
              if (vis.sprite.active) {
                vis.sprite.setTexture('aliens', beatIdx % 2 === 0 ? 0 : 3);
              }
            }
          }
          const k = (u - 0.34) / 0.38;
          const shake = Math.sin(k * Math.PI * 5) * (1 - k * 0.4);
          forwardFrac = 0.88 - 0.32 * k + shake * 0.18;
          squash = 0.24 * Math.exp(-3 * k) * Math.cos(k * Math.PI * 2.5);
          tiltDeg = 11 * shake;
          hopY = -Math.abs(shake) * 4;
        } else {
          // Bounce back to stance before next clash
          const k = (u - 0.72) / 0.28;
          forwardFrac = Phaser.Math.Linear(0.56, 0, k);
          squash = -0.08 * Math.sin(Math.PI * k);
          tiltDeg = 0;
          hopY = -Math.sin(Math.PI * k) * 5;
        }

        for (const a of actors) {
          if (!a.vis.container.active || !a.vis.sprite.active) continue;
          const offset = forwardFrac * a.lungeDist;
          a.vis.container.setPosition(
            a.vis.slotX + a.ux * offset,
            a.vis.slotY + a.uy * offset,
          );
          a.vis.sprite.setY(hopY);
          a.vis.sprite.setScale(
            a.vis.baseScale * (1 + squash),
            a.vis.baseScale * (1 - squash),
          );
          a.vis.sprite.setAngle(a.tiltSign * tiltDeg);
        }
      },
      onComplete: () => {
        if (this.isDestroyed) return;
        for (const a of actors) {
          if (!a.vis.container.active || !a.vis.sprite.active) continue;
          a.vis.container.setPosition(a.vis.slotX, a.vis.slotY);
          a.vis.sprite.setY(0).setAngle(0).setScale(a.vis.baseScale);
        }

        if (playAudio) {
          this.audio.play('invade');
        }

        // Transformation finale: brief squash anticipation -> bright flash & pop into alien!
        for (const { ch, vis } of targetEntries) {
          if (!vis.container.active || !vis.sprite.active) continue;
          const squeezeTw = this.tweens.add({
            targets: vis.sprite,
            scaleX: vis.baseScale * 1.28,
            scaleY: vis.baseScale * 0.72,
            duration: 90,
            ease: 'Quad.easeIn',
            onComplete: () => {
              if (this.isDestroyed || !vis.container.active || !vis.sprite.active) return;

              // Now swap from human to alien!
              this.deferredConversionVisuals.delete(ch.id);
              const totalInRoom = this.puzzleState.characters.filter((c) => c.room === room).length;
              this.updateVisualAttachments(vis, ch, totalInRoom);
              vis.sprite.setTexture('aliens', 3); // joyful transformed alien grin
              vis.sprite.setScale(vis.baseScale * 1.42, vis.baseScale * 0.68);
              vis.sprite.setTint(0xd4ff9e).setTintMode(Phaser.TintModes.FILL);

              this.spawnConversionFlash(vis.slotX, vis.slotY);

              const clearTintTm = this.time.delayedCall(115, () => {
                if (this.isDestroyed || !vis.sprite.active) return;
                vis.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
              });
              this.resultTimers.push(clearTintTm);

              this.playJellyLandBounce(vis, () => {
                if (this.isDestroyed || !vis.sprite.active) return;
                vis.sprite.setTexture('aliens', vis.variantIndex % 4);
              });
            },
          });
          this.activeTweens.push(squeezeTw);
        }

        // Original invader aliens do a celebratory hop too
        for (const { vis } of invaderEntries) {
          if (!vis.container.active || !vis.sprite.active) continue;
          vis.sprite.setTexture('aliens', 3);
          this.playJellyLandBounce(vis, () => {
            if (this.isDestroyed || !vis.sprite.active) return;
            vis.sprite.setTexture('aliens', vis.variantIndex % 4);
          });
        }
      },
    });
    this.activeTweens.push(struggleTw);
  }

  private spawnInvasionClashVfx(cx: number, cy: number, beatIdx: number): void {
    // Central cartoon impact star flash
    const burst = this.add
      .star(cx, cy, 6, 4, 13, beatIdx % 2 === 0 ? 0xffe047 : 0xff5ca8, 0.95)
      .setDepth(15);
    const burstTw = this.tweens.add({
      targets: burst,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      rotation: Math.PI * 0.6,
      duration: 240,
      ease: 'Cubic.easeOut',
      onComplete: () => burst.destroy(),
    });
    this.activeTweens.push(burstTw);

    // Flying neon sparks & tiny stars
    const sparkColors = [0xffe047, 0xff5ca8, 0x5cf2e8, 0x5cff2e];
    for (let i = 0; i < 7; i++) {
      const angle = (Math.PI * 2 * i) / 7 + Math.random() * 0.45;
      const dist = 18 + Math.random() * 18;
      const col = sparkColors[(i + beatIdx) % sparkColors.length];
      const spark =
        i % 2 === 0
          ? this.add.star(cx, cy, 4, 2, 5.2, col, 1).setDepth(15)
          : this.add.circle(cx, cy, 2.8, col, 1).setDepth(15);
      const tw = this.tweens.add({
        targets: spark,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist - 4,
        scale: 0.25,
        alpha: 0,
        rotation: Math.PI,
        duration: 290,
        ease: 'Quad.easeOut',
        onComplete: () => spark.destroy(),
      });
      this.activeTweens.push(tw);
    }

    // Soft cartoon dust / smoke puffs around the scuffle
    for (let i = 0; i < 4; i++) {
      const angle = Math.random() * Math.PI * 2;
      const puffDist = 8 + Math.random() * 14;
      const puff = this.add
        .circle(cx + (Math.random() - 0.5) * 10, cy + 4, 5 + Math.random() * 3, 0xe8d5ff, 0.65)
        .setDepth(14);
      const tw = this.tweens.add({
        targets: puff,
        x: cx + Math.cos(angle) * puffDist,
        y: cy + Math.sin(angle) * puffDist - 6,
        scale: 1.75,
        alpha: 0,
        duration: 340,
        ease: 'Quad.easeOut',
        onComplete: () => puff.destroy(),
      });
      this.activeTweens.push(tw);
    }
  }

  private spawnConversionFlash(x: number, y: number): void {
    const ring = this.add
      .circle(x, y, 10, 0x5cff2e, 0.35)
      .setStrokeStyle(3, 0xd4ff9e, 0.98)
      .setDepth(15);
    const ringTw = this.tweens.add({
      targets: ring,
      scale: 3.1,
      alpha: 0,
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
    this.activeTweens.push(ringTw);

    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10;
      const dist = 24 + Math.random() * 18;
      const col = i % 2 === 0 ? 0x5cff2e : 0xffe047;
      const star = this.add.star(x, y, 4, 2.5, 6.2, col, 1).setDepth(16);
      const tw = this.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scale: 0.2,
        alpha: 0,
        rotation: Math.PI,
        duration: 480,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
      this.activeTweens.push(tw);
    }
  }

  private showRoomStatusTag(room: RoomId, label: string, borderCol: number, textCol: number): void {
    const rb = this.roomBounds.get(room);
    if (!rb) return;
    const prev = this.roomStatusTags.get(room);
    if (prev) prev.destroy();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bg = this.add.graphics();
    bg.fillStyle(0x140e38, 0.96);
    bg.fillRoundedRect(-38, -12, 76, 24, 11);
    bg.lineStyle(2, borderCol, 1);
    bg.strokeRoundedRect(-38, -12, 76, 24, 11);

    const hexColor = '#' + textCol.toString(16).padStart(6, '0');
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: FONT_STACK,
        fontSize: '13px',
        fontStyle: 'bold',
        color: hexColor,
      })
      .setOrigin(0.5, 0.5)
      .setResolution(dpr);

    const tagScale = Phaser.Math.Clamp(this.roomSize / 128, 0.72, 1.0);
    const tag = this.add
      .container(rb.cx, rb.top + Math.max(12, this.roomSize * 0.12), [bg, txt])
      .setScale(tagScale)
      .setDepth(16);
    this.roomStatusTags.set(room, tag);
  }

  private showCharStatusTag(vis: CharVisual, label: string, color: number): void {
    const bg = vis.statusTag.getData('bg') as Phaser.GameObjects.Graphics;
    bg.clear();
    bg.fillStyle(0x130e36, 0.96);
    bg.fillRoundedRect(-30, -10, 60, 20, 9);
    bg.lineStyle(1.8, color, 1);
    bg.strokeRoundedRect(-30, -10, 60, 20, 9);
    vis.statusText.setText(label);
    vis.statusText.setColor('#' + color.toString(16).padStart(6, '0'));
    vis.statusTag.setVisible(true);
  }

  private startVictoryCelebration(): void {
    this.victoryFireworks?.start();
  }

  update(time: number, delta = 16.6667): void {
    this.victoryFireworks?.update(delta);

    // Twinkle background stars & 4-point sparkles
    for (const s of this.starDots) {
      const wave = 0.5 + 0.5 * Math.sin(time * 0.0022 * s.speed + s.phase);
      s.obj.setAlpha(s.baseAlpha + 0.45 * wave);
      if (s.twinkleScale) {
        s.obj.setScale(0.75 + 0.4 * wave);
      }
    }

    // Subtle pulsing golden-yellow halo on mined roads so traps stay unmistakable
    if (this.trapGraphics) {
      const tg = this.trapGraphics;
      tg.clear();
      const visibleTraps = this.getVisibleTraps();
      if (visibleTraps.size > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.0065);
        const baseR = Math.max(12, Math.min(this.roadGap * 0.36, this.roomSize * 0.11));
        for (const key of visibleTraps) {
          const rb = this.roadBounds.get(key);
          if (!rb) continue;
          const isBlocked = this.puzzleState.blockedRoads.has(key);
          const ringR = (isBlocked ? baseR * 1.25 : baseR) + pulse * 4;
          tg.lineStyle(1.8, 0xffe047, 0.28 + pulse * 0.34);
          tg.strokeCircle(rb.cx, rb.cy, ringR);
        }
      }
    }

    // Pulsing guide ring for interactive tutorial targets (road to block or room to drag into)
    if (this.tutorialGraphics) {
      const tutG = this.tutorialGraphics;
      tutG.clear();
      const tut = this.puzzleState?.tutorial;
      if (
        this.puzzleState?.mode === 'tutorial' &&
        this.puzzleState.phase === 'thinking' &&
        tut &&
        !tut.stepCompleted
      ) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.0075);
        if (tut.highlightRoad) {
          const rb = this.roadBounds.get(tut.highlightRoad);
          if (rb) {
            const r = Math.max(18, Math.min(this.roadGap * 0.48, this.roomSize * 0.16)) + pulse * 6;
            tutG.lineStyle(3.2, 0xffe047, 0.55 + pulse * 0.45);
            tutG.strokeCircle(rb.cx, rb.cy, r);
            tutG.lineStyle(1.8, 0xff5ca8, 0.35 + pulse * 0.4);
            tutG.strokeCircle(rb.cx, rb.cy, r + 5);
          }
        }
        if (tut.highlightRoom) {
          const rb = this.roomBounds.get(tut.highlightRoom);
          if (rb) {
            const pad = 5 + pulse * 5;
            tutG.lineStyle(3.2, 0x5cff2e, 0.5 + pulse * 0.5);
            tutG.strokeRoundedRect(
              rb.left - pad,
              rb.top - pad,
              rb.size + pad * 2,
              rb.size + pad * 2,
              22,
            );
          }
        }
      }
    }

    // Gentle squishy idle breathing + bobbing during thinking/title
    if (this.puzzleState.phase === 'thinking') {
      for (const vis of this.charVisuals.values()) {
        if (this.draggingAlienId === vis.id || vis.isAnimating) continue;
        const breath = Math.sin(time * 0.0044 + vis.bobPhase);
        const sx = vis.baseScale * (1 + breath * 0.042);
        const sy = vis.baseScale * (1 - breath * 0.042);
        vis.sprite.setScale(sx, sy);
        vis.sprite.setY(-Math.abs(breath) * 2.8);
        vis.sprite.setAngle(Math.sin(time * 0.0026 + vis.bobPhase) * 2.4);
      }
    } else {
      for (const vis of this.charVisuals.values()) {
        if (vis.isAnimating) continue;
        vis.sprite.setY(0);
        vis.sprite.setAngle(0);
      }
    }
  }
}
