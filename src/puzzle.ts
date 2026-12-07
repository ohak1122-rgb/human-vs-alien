import {
  AlienMovePlan,
  AlienStep,
  CharacterKind,
  CharacterState,
  GameMode,
  HumanMovePlan,
  HumanStep,
  MovementPlan,
  ResultOutcome,
  RoadKey,
  RoomId,
  PuzzleState,
} from './types';

export const ALL_ROOMS: RoomId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const ALL_ROADS: Array<[RoomId, RoomId]> = [
  // Horizontal
  [1, 2],
  [2, 3],
  [4, 5],
  [5, 6],
  [7, 8],
  [8, 9],
  // Vertical
  [1, 4],
  [2, 5],
  [3, 6],
  [4, 7],
  [5, 8],
  [6, 9],
];

const NEIGHBORS: Record<RoomId, RoomId[]> = {
  1: [2, 4],
  2: [1, 3, 5],
  3: [2, 6],
  4: [1, 5, 7],
  5: [2, 4, 6, 8],
  6: [3, 5, 9],
  7: [4, 8],
  8: [5, 7, 9],
  9: [6, 8],
};

export function roadKey(a: RoomId, b: RoomId): RoadKey {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function parseRoadKey(key: RoadKey): [RoomId, RoomId] {
  const [a, b] = key.split('-').map(Number);
  return [a as RoomId, b as RoomId];
}

export function getNeighbors(room: RoomId): RoomId[] {
  return NEIGHBORS[room];
}

export function roomToGrid(room: RoomId): { row: number; col: number } {
  const idx = room - 1;
  return { row: Math.floor(idx / 3), col: idx % 3 };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Finds a randomized shortest path on the 3x3 grid from `start` to `goal`.
 */
export function findShortestPath(start: RoomId, goal: RoomId): RoomId[] {
  if (start === goal) return [start];
  const queue: RoomId[][] = [[start]];
  const visited = new Set<RoomId>([start]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const curr = path[path.length - 1];
    const neighbors = shuffle(NEIGHBORS[curr]);
    for (const next of neighbors) {
      if (next === goal) {
        return [...path, next];
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return [start];
}

function getSafeReachableRooms(start: RoomId, traps: ReadonlySet<RoadKey>): RoomId[] {
  const visited = new Set<RoomId>([start]);
  const queue: RoomId[] = [start];
  const reachable: RoomId[] = [];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const next of NEIGHBORS[curr]) {
      if (visited.has(next)) continue;
      if (traps.has(roadKey(curr, next))) continue;
      visited.add(next);
      reachable.push(next);
      queue.push(next);
    }
  }
  return reachable;
}

export function findShortestPathAvoidingTraps(
  start: RoomId,
  goal: RoomId,
  traps: ReadonlySet<RoadKey>,
): RoomId[] | null {
  if (start === goal) return [start];
  const queue: RoomId[][] = [[start]];
  const visited = new Set<RoomId>([start]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const curr = path[path.length - 1];
    const neighbors = shuffle(NEIGHBORS[curr]);
    for (const next of neighbors) {
      if (traps.has(roadKey(curr, next))) continue;
      if (next === goal) {
        return [...path, next];
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return null;
}

function findMinTrapPath(
  start: RoomId,
  goal: RoomId,
  traps: ReadonlySet<RoadKey>,
): RoomId[] {
  if (start === goal) return [start];
  const dist = new Map<RoomId, number>();
  const parent = new Map<RoomId, RoomId>();
  const unvisited = new Set<RoomId>(ALL_ROOMS);

  for (const r of ALL_ROOMS) {
    dist.set(r, r === start ? 0 : Infinity);
  }

  while (unvisited.size > 0) {
    let curr: RoomId | null = null;
    let bestDist = Infinity;
    for (const r of unvisited) {
      const d = dist.get(r)!;
      if (d < bestDist) {
        bestDist = d;
        curr = r;
      }
    }
    if (curr === null || bestDist === Infinity || curr === goal) break;
    unvisited.delete(curr);

    const neighbors = shuffle(NEIGHBORS[curr]);
    for (const next of neighbors) {
      if (!unvisited.has(next)) continue;
      const weight = traps.has(roadKey(curr, next)) ? 100 : 1;
      const alt = bestDist + weight;
      if (alt < dist.get(next)!) {
        dist.set(next, alt);
        parent.set(next, curr);
      }
    }
  }

  if (!parent.has(goal)) {
    return findShortestPath(start, goal);
  }

  const path: RoomId[] = [goal];
  let step: RoomId | undefined = goal;
  while (step !== undefined && step !== start) {
    step = parent.get(step);
    if (step !== undefined) {
      path.push(step);
    }
  }
  path.reverse();
  return path[0] === start ? path : findShortestPath(start, goal);
}

const TURN1_MAX_SOLUTION_OPS = 3;
const MAX_TURN1_GENERATION_ATTEMPTS = 256;

function buildRandomInitialState(screen: 'title' | 'playing'): PuzzleState {
  const rooms = shuffle(ALL_ROOMS);
  const characters: CharacterState[] = [];
  let nextCharSeq = 1;

  // 1 alien + 8 humans randomly placed 1 per room
  rooms.forEach((room, idx) => {
    const isAlien = idx === 0;
    characters.push({
      id: `c_${nextCharSeq++}`,
      kind: isAlien ? 'alien' : 'human',
      room,
      alerted: false,
      newlyBorn: false,
      targetRoom: null,
      initialTargetRoom: null,
      route: [room],
      initialRoute: [room],
      alienOrder: 0,
      redirectedThisTurn: false,
    });
  });

  // Sort characters by room ID for deterministic initial alienOrder / display consistency
  characters.sort((a, b) => a.room - b.room);

  const state: PuzzleState = {
    mode: 'invasion',
    turn: 1,
    maxTurns: 4,
    phase: 'thinking',
    screen,
    outcome: 'none',
    operationsUsed: 0,
    maxOperations: 10,
    characters,
    blockedRoads: new Set<RoadKey>(),
    traps: new Set<RoadKey>(),
    nextCharSeq,
  };

  assignTurnDestinations(state);
  return state;
}

const SURVIVAL_INITIAL_HUMANS = 3;
const MAX_SURVIVAL_GENERATION_ATTEMPTS = 64;

function buildRandomSurvivalInitialState(screen: 'title' | 'playing'): PuzzleState {
  const rooms = shuffle(ALL_ROOMS);
  const characters: CharacterState[] = [];
  let nextCharSeq = 1;

  // 3 alerted humans + 6 aliens randomly placed 1 per room across the 3x3 grid
  rooms.forEach((room, idx) => {
    const isHuman = idx < SURVIVAL_INITIAL_HUMANS;
    characters.push({
      id: `c_${nextCharSeq++}`,
      kind: isHuman ? 'human' : 'alien',
      room,
      alerted: isHuman, // Humans start in alert mode in Survival Strategy
      newlyBorn: false,
      targetRoom: null,
      initialTargetRoom: null,
      route: [room],
      initialRoute: [room],
      alienOrder: 0,
      redirectedThisTurn: false,
    });
  });

  characters.sort((a, b) => a.room - b.room);

  const state: PuzzleState = {
    mode: 'survival',
    turn: 1,
    maxTurns: 3,
    phase: 'thinking',
    screen,
    outcome: 'none',
    operationsUsed: 0,
    maxOperations: 5,
    characters,
    blockedRoads: new Set<RoadKey>(),
    traps: new Set<RoadKey>(),
    nextCharSeq,
  };

  assignTurnDestinations(state);
  return state;
}

function createSurvivalInitialState(screen: 'title' | 'playing'): PuzzleState {
  const state = buildRandomSurvivalInitialState(screen);
  const totalAliens = 9 - SURVIVAL_INITIAL_HUMANS;

  // Avoid trivial Turn 1 boards where 0 player operations already wipe out every alien
  for (let attempt = 0; attempt < MAX_SURVIVAL_GENERATION_ATTEMPTS; attempt++) {
    const pred = predictThinkingTurn(state);
    if (pred.eliminatedAlienIds.size < totalAliens) {
      return state;
    }
    assignTurnDestinations(state);
  }
  return state;
}

export function createInitialPuzzleState(
  screen: 'title' | 'playing' = 'playing',
  mode: GameMode = 'invasion',
): PuzzleState {
  if (mode === 'survival') {
    return createSurvivalInitialState(screen);
  }

  const state = buildRandomInitialState(screen);
  if (findTurn1Solution(state, TURN1_MAX_SOLUTION_OPS) !== null) {
    return state;
  }

  for (let attempt = 1; attempt < MAX_TURN1_GENERATION_ATTEMPTS; attempt++) {
    if (attempt % 32 === 0) {
      const reshuffled = buildRandomInitialState(screen);
      if (findTurn1Solution(reshuffled, TURN1_MAX_SOLUTION_OPS) !== null) {
        return reshuffled;
      }
    } else {
      assignTurnDestinations(state);
      if (findTurn1Solution(state, TURN1_MAX_SOLUTION_OPS) !== null) {
        return state;
      }
    }
  }

  // Deterministic safe fallback: cyclic shift (+1 mod 9) puts 1 character in each room (0 breeding, 1 invasion in 0 ops)
  state.blockedRoads.clear();
  for (const ch of state.characters) {
    const dest = (((ch.room % 9) + 1) as RoomId);
    ch.newlyBorn = false;
    ch.redirectedThisTurn = false;
    ch.targetRoom = dest;
    ch.initialTargetRoom = dest;
    ch.route = findShortestPath(ch.room, dest);
    ch.initialRoute = [...ch.route];
    ch.alienOrder = ch.kind === 'alien' ? 1 : 0;
  }
  return state;
}

export function assignTurnDestinations(state: PuzzleState): void {
  // Clear turn-only roadblocks and newborn flags when a new Thinking Phase starts
  state.blockedRoads.clear();

  let alienOrderCounter = 1;
  // Shuffle alien order each turn when multiple aliens exist so turn order is genuinely varied & meaningful
  const aliens = shuffle(state.characters.filter((c) => c.kind === 'alien'));
  const alienOrderMap = new Map<string, number>();
  for (const al of aliens) {
    alienOrderMap.set(al.id, alienOrderCounter++);
  }

  for (const ch of state.characters) {
    ch.newlyBorn = false;
    ch.redirectedThisTurn = false;
    const candidates = ALL_ROOMS.filter((r) => r !== ch.room);
    let dest: RoomId;
    let route: RoomId[];

    if (state.mode === 'survival' && ch.kind === 'alien' && state.traps.size > 0) {
      const safeDests = getSafeReachableRooms(ch.room, state.traps);
      if (safeDests.length > 0) {
        dest = safeDests[Math.floor(Math.random() * safeDests.length)];
        route =
          findShortestPathAvoidingTraps(ch.room, dest, state.traps) ??
          findMinTrapPath(ch.room, dest, state.traps);
      } else {
        dest = candidates[Math.floor(Math.random() * candidates.length)];
        route = findMinTrapPath(ch.room, dest, state.traps);
      }
    } else {
      dest = candidates[Math.floor(Math.random() * candidates.length)];
      route = findShortestPath(ch.room, dest);
    }

    ch.targetRoom = dest;
    ch.initialTargetRoom = dest;
    ch.route = route;
    ch.initialRoute = [...route];
    ch.alienOrder = ch.kind === 'alien' ? (alienOrderMap.get(ch.id) ?? 1) : 0;
  }
}

export function canBlockRoad(state: PuzzleState, key: RoadKey): { ok: boolean; reason?: string } {
  if (state.phase !== 'thinking' || state.screen !== 'playing') {
    return { ok: false };
  }
  if (state.blockedRoads.has(key)) {
    return { ok: false, reason: '封鎖済みです' };
  }
  if (state.operationsUsed >= state.maxOperations) {
    return { ok: false, reason: `操作回数が上限（${state.maxOperations}回）です` };
  }
  return { ok: true };
}

export function blockRoad(state: PuzzleState, key: RoadKey): { ok: boolean; reason?: string } {
  const check = canBlockRoad(state, key);
  if (!check.ok) return check;
  state.blockedRoads.add(key);
  state.operationsUsed += 1;
  return { ok: true };
}

export function unblockRoad(state: PuzzleState, key: RoadKey): { ok: boolean; reason?: string } {
  if (state.phase !== 'thinking' || state.screen !== 'playing') {
    return { ok: false };
  }
  if (!state.blockedRoads.has(key)) {
    return { ok: false };
  }
  state.blockedRoads.delete(key);
  state.operationsUsed = Math.max(0, state.operationsUsed - 1);
  return { ok: true };
}

export function toggleRoadBlock(
  state: PuzzleState,
  key: RoadKey,
): { ok: boolean; blocked: boolean; reason?: string } {
  if (state.phase !== 'thinking' || state.screen !== 'playing') {
    return { ok: false, blocked: state.blockedRoads.has(key) };
  }
  if (state.blockedRoads.has(key)) {
    const res = unblockRoad(state, key);
    return { ok: res.ok, blocked: !res.ok, reason: res.reason };
  }
  const res = blockRoad(state, key);
  return { ok: res.ok, blocked: res.ok, reason: res.reason };
}

export function routesEqual(a?: readonly RoomId[], b?: readonly RoomId[]): boolean {
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function isRoutePrefix(prefix: readonly RoomId[], fullRoute?: readonly RoomId[]): boolean {
  if (!fullRoute || prefix.length === 0 || prefix.length > fullRoute.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (prefix[i] !== fullRoute[i]) return false;
  }
  return true;
}

export function isValidRoute(
  route: readonly RoomId[],
  startRoom: RoomId,
  targetRoom?: RoomId,
): boolean {
  if (route.length < 2) return false;
  if (route[0] !== startRoom) return false;
  if (targetRoom !== undefined && route[route.length - 1] !== targetRoom) return false;
  for (let i = 0; i < route.length - 1; i++) {
    if (!NEIGHBORS[route[i]]?.includes(route[i + 1])) {
      return false;
    }
  }
  return true;
}

function findBestBridgePath(
  from: RoomId,
  to: RoomId,
  avoidRooms: ReadonlySet<RoomId>,
  scoreCandidate?: (room: RoomId) => number,
): RoomId[] {
  if (from === to) return [from];
  const queue: RoomId[][] = [[from]];
  const visited = new Set<RoomId>([from]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const curr = path[path.length - 1];
    const neighbors = [...NEIGHBORS[curr]].sort((a, b) => {
      const avoidA = avoidRooms.has(a) && a !== to ? 1 : 0;
      const avoidB = avoidRooms.has(b) && b !== to ? 1 : 0;
      if (avoidA !== avoidB) return avoidA - avoidB;
      if (scoreCandidate) {
        const diff = scoreCandidate(a) - scoreCandidate(b);
        if (Math.abs(diff) > 1e-4) return diff;
      }
      return a - b;
    });

    for (const next of neighbors) {
      if (next === to) {
        return [...path, next];
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return [from];
}

/**
 * Advances a dragged alien's orthogonal path to `hoveredRoom`.
 * - Appends adjacent rooms.
 * - Backtracks/trims cleanly when dragging back to an earlier room or start room.
 * - Interpolates valid orthogonal rooms if pointer skipped diagonally/fast.
 */
export function advanceDragPath(
  currentPath: readonly RoomId[],
  hoveredRoom: RoomId,
  startRoom: RoomId,
  scoreCandidate?: (room: RoomId) => number,
): RoomId[] {
  let path: RoomId[] =
    currentPath.length > 0 && currentPath[0] === startRoom ? [...currentPath] : [startRoom];
  const lastRoom = path[path.length - 1];

  if (hoveredRoom === lastRoom) {
    return path;
  }

  if (hoveredRoom === startRoom) {
    return [startRoom];
  }

  const existingIdx = path.indexOf(hoveredRoom);
  if (existingIdx !== -1) {
    return path.slice(0, existingIdx + 1);
  }

  if (NEIGHBORS[lastRoom].includes(hoveredRoom)) {
    path.push(hoveredRoom);
    return path;
  }

  // Non-adjacent jump: bridge through orthogonal neighbors
  const avoid = new Set<RoomId>(path);
  const bridge = findBestBridgePath(lastRoom, hoveredRoom, avoid, scoreCandidate);
  for (let i = 1; i < bridge.length; i++) {
    const step = bridge[i];
    const idx = path.indexOf(step);
    if (idx !== -1) {
      path = path.slice(0, idx + 1);
    } else {
      path.push(step);
    }
  }
  return path;
}

export function getControllableKind(mode: GameMode): CharacterKind | null {
  return mode === 'survival' ? null : 'alien';
}

function redirectUnit(
  state: PuzzleState,
  charId: string,
  expectedKind: CharacterKind,
  newTarget: RoomId,
  customRoute?: RoomId[],
): { ok: boolean; opDelta?: number; reason?: string } {
  if (state.phase !== 'thinking' || state.screen !== 'playing') {
    return { ok: false };
  }
  const unit = state.characters.find((c) => c.id === charId && c.kind === expectedKind);
  if (!unit) return { ok: false };
  if (newTarget === unit.room) {
    return { ok: false, reason: '今いる部屋は指定できません' };
  }
  if (customRoute !== undefined && !isValidRoute(customRoute, unit.room, newTarget)) {
    return { ok: false, reason: '無効な移動経路です' };
  }

  const initialTarget = unit.initialTargetRoom ?? unit.targetRoom;
  const initialRoute = unit.initialRoute;

  let nextRoute: RoomId[];
  if (customRoute !== undefined) {
    nextRoute = [...customRoute];
  } else if (
    initialTarget !== null &&
    newTarget === initialTarget &&
    initialRoute &&
    initialRoute[0] === unit.room &&
    initialRoute[initialRoute.length - 1] === newTarget
  ) {
    nextRoute = [...initialRoute];
  } else {
    nextRoute = findShortestPath(unit.room, newTarget);
  }

  if (customRoute !== undefined) {
    if (newTarget === unit.targetRoom && routesEqual(nextRoute, unit.route)) {
      return { ok: false, reason: 'すでに同じ経路に指定済みです' };
    }
  } else if (newTarget === unit.targetRoom) {
    return { ok: false, reason: 'すでに行き先に指定済みです' };
  }

  const wasRedirected =
    unit.redirectedThisTurn ||
    (initialTarget !== null &&
      (unit.targetRoom !== initialTarget ||
        (initialRoute !== undefined && !routesEqual(unit.route, initialRoute))));

  const willBeRedirected =
    initialTarget !== null &&
    (newTarget !== initialTarget ||
      (initialRoute !== undefined && !routesEqual(nextRoute, initialRoute)));

  const opDelta = (willBeRedirected ? 1 : 0) - (wasRedirected ? 1 : 0);

  if (opDelta > 0 && state.operationsUsed + opDelta > state.maxOperations) {
    return { ok: false, reason: `操作回数が上限（${state.maxOperations}回）です` };
  }

  unit.targetRoom = newTarget;
  unit.route = nextRoute;
  unit.redirectedThisTurn = willBeRedirected;
  state.operationsUsed = Math.max(0, state.operationsUsed + opDelta);
  return { ok: true, opDelta };
}

export function redirectAlien(
  state: PuzzleState,
  alienId: string,
  newTarget: RoomId,
  customRoute?: RoomId[],
): { ok: boolean; opDelta?: number; reason?: string } {
  if (state.mode === 'survival') {
    return { ok: false };
  }
  return redirectUnit(state, alienId, 'alien', newTarget, customRoute);
}

export function redirectHuman(
  state: PuzzleState,
  humanId: string,
  newTarget: RoomId,
  customRoute?: RoomId[],
): { ok: boolean; opDelta?: number; reason?: string } {
  // Direct destination control of humans is disabled in Survival Strategy (and Invasion Strategy)
  void state;
  void humanId;
  void newTarget;
  void customRoute;
  return { ok: false };
}


export interface ThinkingPrediction {
  humanEffectiveRooms: Map<string, RoomId>;
  alienEffectiveRooms: Map<string, RoomId>;
  eliminatedAlienIds: Set<string>;
  birthRooms: Set<RoomId>;
  breedingHumanIds: Set<string>;
}

/**
 * Splits a human's planned route at the first blocked road to find their effective destination.
 */
export function getEffectiveHumanRoute(
  ch: CharacterState,
  blockedRoads: ReadonlySet<RoadKey>,
): { reachableRoute: RoomId[]; blockedTail: RoomId[]; effectiveRoom: RoomId } {
  if (ch.route.length <= 1) {
    return { reachableRoute: [ch.room], blockedTail: [], effectiveRoom: ch.room };
  }

  let currentRoom = ch.room;
  const reachableRoute: RoomId[] = [currentRoom];
  for (let i = 1; i < ch.route.length; i++) {
    const nextRoom = ch.route[i];
    const key = roadKey(currentRoom, nextRoom);
    if (blockedRoads.has(key)) {
      return {
        reachableRoute,
        blockedTail: ch.route.slice(i - 1),
        effectiveRoom: currentRoom,
      };
    }
    reachableRoute.push(nextRoom);
    currentRoom = nextRoom;
  }

  return {
    reachableRoute,
    blockedTail: [],
    effectiveRoom: currentRoom,
  };
}

/**
 * Pure non-mutating prediction of effective destinations and breeding rooms during the Thinking Phase.
 * Mirrors simultaneous step-by-step resolveMovementPhase + evaluateResultPhase birth rule.
 */
export function predictThinkingTurn(state: PuzzleState): ThinkingPrediction {
  const humanEffectiveRooms = new Map<string, RoomId>();
  const alienEffectiveRooms = new Map<string, RoomId>();
  const eliminatedAlienIds = new Set<string>();
  const birthRooms = new Set<RoomId>();
  const breedingHumanIds = new Set<string>();

  const roadblocksAffectHumans = true;
  const roadblocksAffectAliens = false;

  const simTraps = new Set<RoadKey>(state.traps);
  const humans = state.characters.filter((c) => c.kind === 'human');
  const aliens = state.characters
    .filter((c) => c.kind === 'alien')
    .sort((a, b) => a.alienOrder - b.alienOrder);

  const humanRunners = humans.map((h) => ({
    ch: h,
    currentRoom: h.room,
    stopped: false,
    placedTrapThisTurn: false,
  }));

  const alienRunners = aliens.map((al) => ({
    ch: al,
    currentRoom: al.room,
    stopped: false,
    eliminated: false,
  }));

  const maxSteps = Math.max(
    0,
    ...humans.map((h) => Math.max(0, h.route.length - 1)),
    ...aliens.map((al) => Math.max(0, al.route.length - 1)),
  );

  for (let stepIdx = 0; stepIdx < maxSteps; stepIdx++) {
    // 1. Humans advance 1 step (alerted humans place a trap on their first crossed road)
    for (const hr of humanRunners) {
      if (hr.stopped || stepIdx + 1 >= hr.ch.route.length) continue;
      const nextRoom = hr.ch.route[stepIdx + 1];
      const key = roadKey(hr.currentRoom, nextRoom);
      if (roadblocksAffectHumans && state.blockedRoads.has(key)) {
        hr.stopped = true;
        continue;
      }
      if (hr.ch.alerted && !hr.placedTrapThisTurn) {
        hr.placedTrapThisTurn = true;
        simTraps.add(key);
      }
      hr.currentRoom = nextRoom;
    }

    // 2. Aliens advance 1 step simultaneously (ordered by alienOrder for same-step trap ties)
    for (const ar of alienRunners) {
      if (ar.eliminated || ar.stopped || stepIdx + 1 >= ar.ch.route.length) continue;
      const nextRoom = ar.ch.route[stepIdx + 1];
      const key = roadKey(ar.currentRoom, nextRoom);
      if (roadblocksAffectAliens && state.blockedRoads.has(key)) {
        ar.stopped = true;
        continue;
      }
      if (simTraps.has(key)) {
        simTraps.delete(key);
        ar.eliminated = true;
        eliminatedAlienIds.add(ar.ch.id);
        continue;
      }
      ar.currentRoom = nextRoom;
    }
  }

  for (const hr of humanRunners) {
    humanEffectiveRooms.set(hr.ch.id, hr.currentRoom);
  }
  for (const ar of alienRunners) {
    if (!ar.eliminated) {
      alienEffectiveRooms.set(ar.ch.id, ar.currentRoom);
    }
  }

  for (const room of ALL_ROOMS) {
    const roomHumans = humans.filter((h) => humanEffectiveRooms.get(h.id) === room);
    const roomAlienCount = aliens.filter(
      (al) => !eliminatedAlienIds.has(al.id) && alienEffectiveRooms.get(al.id) === room,
    ).length;

    if (roomAlienCount === 0 && roomHumans.length === 2) {
      birthRooms.add(room);
      for (const h of roomHumans) {
        breedingHumanIds.add(h.id);
      }
    }
  }

  return {
    humanEffectiveRooms,
    alienEffectiveRooms,
    eliminatedAlienIds,
    birthRooms,
    breedingHumanIds,
  };
}

/**
 * Resolves the Movement Phase deterministically step-by-step with simultaneous human & alien movement.
 * Mutates character rooms & traps and returns the exact MovementPlan for synchronized animation playback.
 */
export function resolveMovementPhase(state: PuzzleState): MovementPlan {
  state.phase = 'moving';

  const roadblocksAffectHumans = true;
  const roadblocksAffectAliens = false;

  const humans = state.characters.filter((c) => c.kind === 'human');
  const aliens = state.characters
    .filter((c) => c.kind === 'alien')
    .sort((a, b) => a.alienOrder - b.alienOrder);

  const humanRunners = humans.map((h) => ({
    ch: h,
    steps: [] as HumanStep[],
    currentRoom: h.room,
    stopped: false,
    placedTrapThisTurn: false,
  }));

  const alienRunners = aliens.map((al) => ({
    ch: al,
    steps: [] as AlienStep[],
    currentRoom: al.room,
    stopped: false,
    eliminated: false,
  }));

  const eliminatedIds = new Set<string>();
  const maxSteps = Math.max(
    0,
    ...humans.map((h) => Math.max(0, h.route.length - 1)),
    ...aliens.map((al) => Math.max(0, al.route.length - 1)),
  );

  for (let stepIdx = 0; stepIdx < maxSteps; stepIdx++) {
    // 1. Humans step simultaneously; blocked roads bounce them back & end movement.
    //    Alerted humans place a trap on the FIRST road they successfully pass through this turn.
    for (const hr of humanRunners) {
      if (hr.stopped || stepIdx + 1 >= hr.ch.route.length) continue;
      const nextRoom = hr.ch.route[stepIdx + 1];
      const key = roadKey(hr.currentRoom, nextRoom);
      if (roadblocksAffectHumans && state.blockedRoads.has(key)) {
        hr.steps.push({ from: hr.currentRoom, to: nextRoom, blocked: true });
        hr.stopped = true;
        continue;
      }

      let placedTrapOn: RoadKey | undefined;
      if (hr.ch.alerted && !hr.placedTrapThisTurn) {
        hr.placedTrapThisTurn = true;
        if (!state.traps.has(key)) {
          state.traps.add(key);
          placedTrapOn = key;
        }
      }
      hr.steps.push({ from: hr.currentRoom, to: nextRoom, blocked: false, placedTrapOn });
      hr.currentRoom = nextRoom;
    }

    // 2. Aliens step simultaneously on the same hop (ordered by alienOrder for ties).
    //    Aliens ignore roadblocks in all modes and pass through blocked roads freely.
    //    First alien to cross a trapped road triggers it, disappears, and consumes the trap.
    for (const ar of alienRunners) {
      if (ar.eliminated || ar.stopped || stepIdx + 1 >= ar.ch.route.length) continue;
      const nextRoom = ar.ch.route[stepIdx + 1];
      const key = roadKey(ar.currentRoom, nextRoom);
      if (roadblocksAffectAliens && state.blockedRoads.has(key)) {
        ar.steps.push({ from: ar.currentRoom, to: nextRoom, blocked: true });
        ar.stopped = true;
        continue;
      }
      if (state.traps.has(key)) {
        state.traps.delete(key);
        ar.steps.push({ from: ar.currentRoom, to: nextRoom, triggeredTrapOn: key });
        ar.eliminated = true;
        eliminatedIds.add(ar.ch.id);
        continue;
      }
      ar.steps.push({ from: ar.currentRoom, to: nextRoom });
      ar.currentRoom = nextRoom;
    }
  }

  const humanPlans: HumanMovePlan[] = humanRunners.map((hr) => {
    hr.ch.room = hr.currentRoom;
    return {
      charId: hr.ch.id,
      steps: hr.steps,
      finalRoom: hr.currentRoom,
    };
  });

  const alienPlans: AlienMovePlan[] = alienRunners.map((ar) => {
    ar.ch.room = ar.currentRoom;
    return {
      charId: ar.ch.id,
      alienOrder: ar.ch.alienOrder,
      steps: ar.steps,
      finalRoom: ar.currentRoom,
      eliminated: ar.eliminated,
    };
  });

  // Remove eliminated aliens
  if (eliminatedIds.size > 0) {
    state.characters = state.characters.filter((c) => !eliminatedIds.has(c.id));
  }

  return { humanPlans, alienPlans };
}

/**
 * Evaluates Result Phase: Invasion, Alert propagation, Birth, and Win/Loss.
 */
export function evaluateResultPhase(state: PuzzleState): ResultOutcome {
  state.phase = 'result';

  const invadedRooms: RoomId[] = [];
  const convertedCharIds: string[] = [];
  const newlyAlertedIds: string[] = [];
  const birthRooms: RoomId[] = [];
  const bornCharIds: string[] = [];

  for (const room of ALL_ROOMS) {
    const occupants = state.characters.filter((c) => c.room === room);
    const aliens = occupants.filter((c) => c.kind === 'alien');
    const humans = occupants.filter((c) => c.kind === 'human');

    // Invasion: aliens >= humans (both > 0)
    if (aliens.length > 0 && humans.length > 0 && aliens.length >= humans.length) {
      invadedRooms.push(room);
      for (const h of humans) {
        h.kind = 'alien';
        h.alerted = false;
        h.targetRoom = null;
        h.initialTargetRoom = null;
        h.route = [room];
        h.initialRoute = [room];
        convertedCharIds.push(h.id);
      }
    }

    // Birth: 0 aliens and exactly 2 humans
    if (aliens.length === 0 && humans.length === 2) {
      birthRooms.push(room);
    }
  }

  // Alert propagation: humans in rooms adjacent to invaded rooms become permanently alerted
  if (invadedRooms.length > 0) {
    const adjacentToInvasion = new Set<RoomId>();
    for (const r of invadedRooms) {
      for (const nb of getNeighbors(r)) {
        adjacentToInvasion.add(nb);
      }
    }
    for (const ch of state.characters) {
      if (ch.kind === 'human' && adjacentToInvasion.has(ch.room) && !ch.alerted) {
        ch.alerted = true;
        newlyAlertedIds.push(ch.id);
      }
    }
  }

  // Spawn newly born humans (act starting next turn)
  for (const room of birthRooms) {
    const newHuman: CharacterState = {
      id: `c_${state.nextCharSeq++}`,
      kind: 'human',
      room,
      alerted: false,
      newlyBorn: true,
      targetRoom: null,
      initialTargetRoom: null,
      route: [room],
      initialRoute: [room],
      alienOrder: 0,
      redirectedThisTurn: false,
    };
    state.characters.push(newHuman);
    bornCharIds.push(newHuman.id);
  }

  const humansRemaining = state.characters.filter((c) => c.kind === 'human').length;
  const aliensRemaining = state.characters.filter((c) => c.kind === 'alien').length;

  let outcome: 'none' | 'victory' | 'defeat' = 'none';
  if (state.mode === 'survival') {
    if (humansRemaining === 0) {
      outcome = 'defeat';
    } else if (aliensRemaining === 0) {
      outcome = 'victory';
    } else if (state.turn >= state.maxTurns) {
      outcome = humansRemaining > aliensRemaining ? 'victory' : 'defeat';
    }
  } else {
    if (humansRemaining === 0) {
      outcome = 'victory';
    } else if (state.turn >= state.maxTurns) {
      outcome = 'defeat';
    }
  }

  return {
    invadedRooms,
    convertedCharIds,
    newlyAlertedIds,
    birthRooms,
    bornCharIds,
    humansRemaining,
    aliensRemaining,
    outcome,
  };
}

export interface Turn1Solution {
  blockedRoads: RoadKey[];
  alienTarget: RoomId | null;
  opsUsed: number;
}

const ALL_ROAD_KEYS: RoadKey[] = ALL_ROADS.map(([a, b]) => roadKey(a, b));
const ROAD_INDEX_BY_KEY = new Map<RoadKey, number>(
  ALL_ROAD_KEYS.map((key, idx) => [key, idx]),
);

function collectBitMasks(bits: number[], size: number): number[] {
  const masks: number[] = [];
  function dfs(startIdx: number, remaining: number, mask: number): void {
    if (remaining === 0) {
      masks.push(mask);
      return;
    }
    const limit = bits.length - remaining;
    for (let i = startIdx; i <= limit; i++) {
      dfs(i + 1, remaining - 1, mask | bits[i]);
    }
  }
  if (size <= bits.length) {
    dfs(0, size, 0);
  }
  return masks;
}

function maskToRoadKeys(mask: number): RoadKey[] {
  const keys: RoadKey[] = [];
  for (let i = 0; i < ALL_ROAD_KEYS.length; i++) {
    if ((mask & (1 << i)) !== 0) {
      keys.push(ALL_ROAD_KEYS[i]);
    }
  }
  return keys;
}

/**
 * Checks whether a clean Turn 1 state has a valid sequence of <= maxOps operations
 * (roadblocks and/or redirecting the single alien) that achieves BOTH:
 * 1) No room breeds (no room without an alien has exactly 2 humans).
 * 2) At least one invasion occurs (the alien's destination room has >= 1 human and aliens >= humans).
 */
export function findTurn1Solution(state: PuzzleState, maxOps = 3): Turn1Solution | null {
  const budget = Math.min(maxOps, state.maxOperations - state.operationsUsed);
  if (budget < 0) return null;

  const humans = state.characters.filter((c) => c.kind === 'human');
  const aliens = state.characters.filter((c) => c.kind === 'alien');
  if (
    aliens.length !== 1 ||
    state.traps.size > 0 ||
    state.blockedRoads.size > 0 ||
    humans.some((h) => h.alerted)
  ) {
    return null;
  }

  const alien = aliens[0];
  const initialAlienTarget = alien.targetRoom ?? alien.initialTargetRoom ?? alien.room;
  if (initialAlienTarget === alien.room && budget === 0) {
    return null;
  }

  let activeMask = 0;
  const compiledHumans = humans.map((h) => {
    const route = h.route.length > 0 ? h.route : [h.room];
    const edgeBits: number[] = [];
    for (let i = 0; i < route.length - 1; i++) {
      const idx = ROAD_INDEX_BY_KEY.get(roadKey(route[i], route[i + 1]));
      if (idx !== undefined) {
        const bit = 1 << idx;
        edgeBits.push(bit);
        activeMask |= bit;
      } else {
        edgeBits.push(0);
      }
    }
    return { route, edgeBits };
  });

  const activeBits: number[] = [];
  for (let i = 0; i < ALL_ROAD_KEYS.length; i++) {
    if ((activeMask & (1 << i)) !== 0) {
      activeBits.push(1 << i);
    }
  }

  const counts = new Int32Array(10);
  const evalCache = new Map<number, { noRedirectWorks: boolean; redirectTarget: RoomId | null }>();

  const evaluateMask = (mask: number) => {
    const cached = evalCache.get(mask);
    if (cached) return cached;

    counts.fill(0);
    for (let hIdx = 0; hIdx < compiledHumans.length; hIdx++) {
      const { route, edgeBits } = compiledHumans[hIdx];
      let finalRoom = route[route.length - 1];
      for (let i = 0; i < edgeBits.length; i++) {
        if ((mask & edgeBits[i]) !== 0) {
          finalRoom = route[i];
          break;
        }
      }
      counts[finalRoom]++;
    }

    let hasBreeding = false;
    for (let r = 1; r <= 9; r++) {
      if (counts[r] === 2) {
        hasBreeding = true;
        break;
      }
    }

    let res: { noRedirectWorks: boolean; redirectTarget: RoomId | null };
    if (hasBreeding) {
      res = { noRedirectWorks: false, redirectTarget: null };
    } else {
      const noRedirectWorks =
        initialAlienTarget !== alien.room && counts[initialAlienTarget] === 1;
      let redirectTarget: RoomId | null = null;
      for (const r of ALL_ROOMS) {
        if (r !== alien.room && r !== initialAlienTarget && counts[r] === 1) {
          redirectTarget = r;
          break;
        }
      }
      res = { noRedirectWorks, redirectTarget };
    }

    evalCache.set(mask, res);
    return res;
  };

  const masksBySize: number[][] = [];
  for (let totalOps = 0; totalOps <= budget; totalOps++) {
    // 1. Check 1 alien redirect + (totalOps - 1) roadblocks
    if (totalOps >= 1) {
      const prevMasks = masksBySize[totalOps - 1] ?? [];
      for (const mask of prevMasks) {
        const res = evaluateMask(mask);
        if (res.redirectTarget !== null) {
          return {
            blockedRoads: maskToRoadKeys(mask),
            alienTarget: res.redirectTarget,
            opsUsed: totalOps,
          };
        }
      }
    }

    // 2. Check 0 alien redirects + totalOps roadblocks
    const masks = collectBitMasks(activeBits, totalOps);
    masksBySize[totalOps] = masks;
    for (const mask of masks) {
      const res = evaluateMask(mask);
      if (res.noRedirectWorks) {
        return {
          blockedRoads: maskToRoadKeys(mask),
          alienTarget: null,
          opsUsed: totalOps,
        };
      }
    }
  }

  return null;
}

