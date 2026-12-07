export type RoomId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type RoadKey = string; // e.g. "1-2", "1-4" (always min-max)

export type Phase = 'thinking' | 'moving' | 'result';

export type GameMode = 'invasion' | 'survival' | 'tutorial';

export type ScreenMode = 'title' | 'playing' | 'gameover';
export type Outcome = 'none' | 'victory' | 'defeat';

export type CharacterKind = 'human' | 'alien';

export interface TutorialRuntimeMeta {
  stepIndex: number; // 0..4
  totalSteps: number;
  title: string;
  instruction: string;
  highlightRoad?: RoadKey;
  highlightRoom?: RoomId;
  allowRoadBlock: boolean;
  allowAlienDrag: boolean;
  canStartMove: boolean;
  stepCompleted: boolean;
  allCompleted: boolean;
}

export interface CharacterState {
  id: string;
  kind: CharacterKind;
  room: RoomId;
  alerted: boolean;
  newlyBorn: boolean;
  targetRoom: RoomId | null;
  initialTargetRoom: RoomId | null;
  route: RoomId[]; // includes starting room at index 0
  initialRoute?: RoomId[];
  alienOrder: number; // 1-based for aliens, 0 for humans
  redirectedThisTurn: boolean;
}

export interface HumanStep {
  from: RoomId;
  to: RoomId;
  blocked: boolean;
  placedTrapOn?: RoadKey;
}

export interface HumanMovePlan {
  charId: string;
  steps: HumanStep[];
  finalRoom: RoomId;
}

export interface AlienStep {
  from: RoomId;
  to: RoomId;
  blocked?: boolean;
  triggeredTrapOn?: RoadKey;
}

export interface AlienMovePlan {
  charId: string;
  alienOrder: number;
  steps: AlienStep[];
  finalRoom: RoomId;
  eliminated: boolean;
}

export interface MovementPlan {
  humanPlans: HumanMovePlan[];
  alienPlans: AlienMovePlan[];
}

export interface ResultOutcome {
  invadedRooms: RoomId[];
  convertedCharIds: string[];
  newlyAlertedIds: string[];
  birthRooms: RoomId[];
  bornCharIds: string[];
  humansRemaining: number;
  aliensRemaining: number;
  outcome: Outcome;
}

export interface PuzzleState {
  mode: GameMode;
  turn: number; // 1..maxTurns
  maxTurns: number; // 4 (invasion) | 3 (survival) | tutorial step turns
  phase: Phase;
  screen: ScreenMode;
  outcome: Outcome;
  operationsUsed: number;
  maxOperations: number; // 10 (invasion) | 5 (survival)
  characters: CharacterState[];
  blockedRoads: Set<RoadKey>;
  traps: Set<RoadKey>;
  nextCharSeq: number;
  activeRooms?: RoomId[];
  tutorial?: TutorialRuntimeMeta;
}

export interface GameHandle {
  state: {
    mode: GameMode;
    screen: ScreenMode;
    outcome: Outcome;
    turn: number;
    phase: Phase;
    operationsUsed: number;
    humansRemaining: number;
    aliensRemaining: number;
    score: number;
    lives: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  _scene?: unknown;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave(cb: (reason: string) => unknown, options?: { intervalMs?: number; key?: string }): () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
