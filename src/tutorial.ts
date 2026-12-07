import { CharacterState, PuzzleState, RoadKey, RoomId, TutorialRuntimeMeta } from './types';

export const TUTORIAL_STEP_COUNT = 5;

function makeChar(
  id: string,
  kind: 'human' | 'alien',
  room: RoomId,
  route: RoomId[],
  opts: { alerted?: boolean; alienOrder?: number } = {},
): CharacterState {
  const targetRoom = route.length > 1 ? route[route.length - 1] : null;
  return {
    id,
    kind,
    room,
    alerted: opts.alerted ?? false,
    newlyBorn: false,
    targetRoom,
    initialTargetRoom: targetRoom,
    route: [...route],
    initialRoute: [...route],
    alienOrder: kind === 'alien' ? (opts.alienOrder ?? 1) : 0,
    redirectedThisTurn: false,
  };
}

export function createTutorialStepState(stepIndex: number): PuzzleState {
  const clamped = Math.max(0, Math.min(TUTORIAL_STEP_COUNT - 1, stepIndex));

  let activeRooms: RoomId[] = [1, 2, 3];
  let maxTurns = 1;
  let maxOperations = 1;
  let characters: CharacterState[] = [];
  let tutorial: TutorialRuntimeMeta;

  if (clamped === 0) {
    // Step 1: Invasion (aliens >= humans in same room -> humans become aliens)
    activeRooms = [1, 2, 3];
    maxTurns = 1;
    maxOperations = 0;
    characters = [
      makeChar('t1_alien', 'alien', 1, [1, 2], { alienOrder: 1 }),
      makeChar('t1_human', 'human', 3, [3, 2]),
    ];
    tutorial = {
      stepIndex: 0,
      totalSteps: TUTORIAL_STEP_COUNT,
      title: 'ルール① 侵略',
      instruction:
        '同じ部屋で「宇宙人 ≧ 人間」になると、人間は侵略されて宇宙人に変わります。「移動開始」を押して見てみよう！',
      allowRoadBlock: false,
      allowAlienDrag: false,
      canStartMove: true,
      stepCompleted: false,
      allCompleted: false,
    };
  } else if (clamped === 1) {
    // Step 2: Alert mode & Mines (2 turns)
    // Turn 1: Alien(1->2) + HumanA(3->2) invade in 2; HumanB(2->3) becomes alerted in 3.
    // Turn 2: Alerted HumanB(3->2) lays mine on 2-3; Alien1(2->3) steps on mine and vanishes!
    activeRooms = [1, 2, 3];
    maxTurns = 2;
    maxOperations = 0;
    characters = [
      makeChar('t2_alien', 'alien', 1, [1, 2], { alienOrder: 1 }),
      makeChar('t2_human_a', 'human', 3, [3, 2]),
      makeChar('t2_human_b', 'human', 2, [2, 3]),
    ];
    tutorial = {
      stepIndex: 1,
      totalSteps: TUTORIAL_STEP_COUNT,
      title: 'ルール② 警戒モードと地雷',
      instruction:
        '侵略された部屋の隣にいる人間は「警戒モード（！）」になります。まずは「移動開始」で侵略を起こしてみよう！',
      allowRoadBlock: false,
      allowAlienDrag: false,
      canStartMove: true,
      stepCompleted: false,
      allCompleted: false,
    };
  } else if (clamped === 2) {
    // Step 3: Breeding (2 humans in a room with 0 aliens -> new human born)
    activeRooms = [1, 2, 3];
    maxTurns = 1;
    maxOperations = 0;
    characters = [
      makeChar('t3_human_a', 'human', 1, [1, 2]),
      makeChar('t3_human_b', 'human', 3, [3, 2]),
    ];
    tutorial = {
      stepIndex: 2,
      totalSteps: TUTORIAL_STEP_COUNT,
      title: 'ルール③ 繁殖',
      instruction:
        '宇宙人がいない部屋に人間が2人そろうと、繁殖して人間が1人増えます。「移動開始」を押してみよう！',
      allowRoadBlock: false,
      allowAlienDrag: false,
      canStartMove: true,
      stepCompleted: false,
      allCompleted: false,
    };
  } else if (clamped === 3) {
    // Step 4: Roadblocks (minimal 2 rooms [1, 2], 1 road "1-2")
    // Human(1->2) stops in 1; Alien(2->1) passes through blocked road into 1!
    activeRooms = [1, 2];
    maxTurns = 1;
    maxOperations = 1;
    characters = [
      makeChar('t4_human', 'human', 1, [1, 2]),
      makeChar('t4_alien', 'alien', 2, [2, 1], { alienOrder: 1 }),
    ];
    tutorial = {
      stepIndex: 3,
      totalSteps: TUTORIAL_STEP_COUNT,
      title: 'ルール④ 道の封鎖',
      instruction:
        '道をクリックすると封鎖できます。人間は通れず直前の部屋に留まり、宇宙人は通れます！光っている道をクリックしよう！',
      highlightRoad: '1-2',
      allowRoadBlock: true,
      allowAlienDrag: false,
      canStartMove: false,
      stepCompleted: false,
      allCompleted: false,
    };
  } else {
    // Step 5: Alien Drag Control in Invasion Strategy
    // Alien(1->2), Human(2->3) -> Player drags Alien to Room 3!
    activeRooms = [1, 2, 3];
    maxTurns = 1;
    maxOperations = 1;
    characters = [
      makeChar('t5_alien', 'alien', 1, [1, 2], { alienOrder: 1 }),
      makeChar('t5_human', 'human', 2, [2, 3]),
    ];
    tutorial = {
      stepIndex: 4,
      totalSteps: TUTORIAL_STEP_COUNT,
      title: 'ルール⑤ 宇宙人の操作',
      instruction:
        '侵略戦略では宇宙人をドラッグして行き先を変えられます。宇宙人を「部屋3」へドラッグしよう！',
      highlightRoom: 3,
      allowRoadBlock: false,
      allowAlienDrag: true,
      canStartMove: false,
      stepCompleted: false,
      allCompleted: false,
    };
  }

  return {
    mode: 'tutorial',
    turn: 1,
    maxTurns,
    phase: 'thinking',
    screen: 'playing',
    outcome: 'none',
    operationsUsed: 0,
    maxOperations,
    characters,
    blockedRoads: new Set<RoadKey>(),
    traps: new Set<RoadKey>(),
    nextCharSeq: 100,
    activeRooms,
    tutorial,
  };
}

/**
 * Updates tutorial guidance and move readiness based on player actions during the thinking phase.
 */
export function refreshTutorialMeta(state: PuzzleState): void {
  const tut = state.tutorial;
  if (state.mode !== 'tutorial' || !tut || tut.stepCompleted) return;

  if (tut.stepIndex === 3) {
    const blocked = state.blockedRoads.has('1-2');
    tut.canStartMove = blocked;
    tut.highlightRoad = blocked ? undefined : '1-2';
    tut.instruction = blocked
      ? '封鎖完了！人間は部屋1に留まり、宇宙人は封鎖を通過します。「移動開始」を押して確認しよう！'
      : '道をクリックすると封鎖できます。人間は通れず直前の部屋に留まり、宇宙人は通れます！光っている道をクリックしよう！';
  } else if (tut.stepIndex === 4) {
    const alien = state.characters.find((c) => c.kind === 'alien');
    const aimedAt3 = alien?.targetRoom === 3;
    tut.canStartMove = aimedAt3;
    tut.highlightRoom = aimedAt3 ? undefined : 3;
    tut.instruction = aimedAt3
      ? 'ばっちり！宇宙人の行き先を部屋3に変更できました。「移動開始」で侵略しよう！'
      : '侵略戦略では宇宙人をドラッグして行き先を変えられます。宇宙人を「部屋3」へドラッグしよう！';
  }
}

/**
 * For multi-turn tutorial steps (Step 2), sets up the deterministic next turn.
 * Returns true if the step continues to another turn, or false if the step is now finished.
 */
export function prepareTutorialNextTurn(state: PuzzleState): boolean {
  const tut = state.tutorial;
  if (state.mode !== 'tutorial' || !tut) return false;

  if (tut.stepIndex === 1 && state.turn === 1) {
    state.turn = 2;
    state.phase = 'thinking';
    state.blockedRoads.clear();

    const aliens = state.characters.filter((c) => c.kind === 'alien');
    const humans = state.characters.filter((c) => c.kind === 'human');

    // First alien crosses 2 -> 3 (hits the mine laid by alerted human on 2-3)
    if (aliens[0]) {
      aliens[0].alienOrder = 1;
      aliens[0].route = [2, 3];
      aliens[0].initialRoute = [2, 3];
      aliens[0].targetRoom = 3;
      aliens[0].initialTargetRoom = 3;
      aliens[0].redirectedThisTurn = false;
    }
    // Second alien safely moves 2 -> 1
    if (aliens[1]) {
      aliens[1].alienOrder = 2;
      aliens[1].route = [2, 1];
      aliens[1].initialRoute = [2, 1];
      aliens[1].targetRoom = 1;
      aliens[1].initialTargetRoom = 1;
      aliens[1].redirectedThisTurn = false;
    }
    // Alerted human moves 3 -> 2 (places mine on road 2-3)
    if (humans[0]) {
      humans[0].newlyBorn = false;
      humans[0].route = [3, 2];
      humans[0].initialRoute = [3, 2];
      humans[0].targetRoom = 2;
      humans[0].initialTargetRoom = 2;
      humans[0].redirectedThisTurn = false;
    }

    tut.instruction =
      '隣の人間が警戒モード（！）に！移動で最初に通った道に地雷を設置し、踏んだ宇宙人は消滅します。「移動開始」を押そう！';
    tut.canStartMove = true;
    return true;
  }

  return false;
}

/**
 * Marks the current tutorial step as completed with a clear takeaway message.
 */
export function markTutorialStepCompleted(state: PuzzleState): void {
  const tut = state.tutorial;
  if (state.mode !== 'tutorial' || !tut) return;

  tut.stepCompleted = true;
  tut.canStartMove = false;
  tut.highlightRoad = undefined;
  tut.highlightRoom = undefined;
  tut.allCompleted = tut.stepIndex >= tut.totalSteps - 1;

  for (const ch of state.characters) {
    ch.targetRoom = null;
    ch.route = [ch.room];
  }

  const takeaways = [
    'クリア！同じ部屋で宇宙人 ≧ 人間になると、人間は宇宙人に変わります。',
    'クリア！警戒モードの人間が地雷を設置し、踏んだ宇宙人が消滅しました！',
    'クリア！宇宙人がいない部屋に人間が2人そろうと、新しい人間が誕生します。',
    'クリア！封鎖した道は人間だけが通れず、宇宙人はそのまま通過できました！',
    'チュートリアル完了！これで準備万端。好きな戦略モードで遊んでみよう！',
  ];
  tut.instruction = takeaways[tut.stepIndex] ?? takeaways[takeaways.length - 1];
}
