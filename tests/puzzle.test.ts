import { describe, expect, it } from 'vitest';
import {
  advanceDragPath,
  assignTurnDestinations,
  blockRoad,
  createInitialPuzzleState,
  evaluateResultPhase,
  findShortestPath,
  findTurn1Solution,
  getControllableKind,
  getEffectiveHumanRoute,
  isValidRoute,
  predictThinkingTurn,
  redirectAlien,
  redirectHuman,
  resolveMovementPhase,
  roadKey,
  toggleRoadBlock,
} from '../src/puzzle';
import type { RoomId } from '../src/types';

describe('Alien Invasion Puzzle Rules', () => {
  it('initializes with 8 normal humans and 1 alien, 1 per room', () => {
    const state = createInitialPuzzleState('playing');
    expect(state.turn).toBe(1);
    expect(state.operationsUsed).toBe(0);
    expect(state.characters).toHaveLength(9);

    const humans = state.characters.filter((c) => c.kind === 'human');
    const aliens = state.characters.filter((c) => c.kind === 'alien');
    expect(humans).toHaveLength(8);
    expect(aliens).toHaveLength(1);
    expect(humans.every((h) => !h.alerted && !h.newlyBorn)).toBe(true);

    const rooms = new Set(state.characters.map((c) => c.room));
    expect(rooms.size).toBe(9);
  });

  it('roadblock stops human at previous room, alien ignores roadblock, and blocks clear next turn', () => {
    const state = createInitialPuzzleState('playing');
    state.characters = [
      {
        id: 'h1',
        kind: 'human',
        room: 1,
        alerted: false,
        newlyBorn: false,
        targetRoom: 3,
        initialTargetRoom: 3,
        route: [1, 2, 3],
        alienOrder: 0,
        redirectedThisTurn: false,
      },
      {
        id: 'a1',
        kind: 'alien',
        room: 4,
        alerted: false,
        newlyBorn: false,
        targetRoom: 6,
        initialTargetRoom: 6,
        route: [4, 5, 6],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    expect(blockRoad(state, roadKey(2, 3)).ok).toBe(true);
    expect(blockRoad(state, roadKey(4, 5)).ok).toBe(true);
    expect(state.operationsUsed).toBe(2);

    const plan = resolveMovementPhase(state);
    // Human passed 1->2, hit block at 2->3, stopped at room 2
    expect(plan.humanPlans[0].finalRoom).toBe(2);
    expect(plan.humanPlans[0].steps[1].blocked).toBe(true);
    // Alien ignored block 4->5 and reached room 6
    expect(plan.alienPlans[0].finalRoom).toBe(6);

    assignTurnDestinations(state);
    expect(state.blockedRoads.size).toBe(0);
  });

  it('alien redirection charges at most 1 op per turn, allows free re-redirection, and refunds 1 op when restored to initial destination', () => {
    const state = createInitialPuzzleState('playing');
    const alien = state.characters.find((c) => c.kind === 'alien')!;
    const currentRoom = alien.room;
    const initialTarget = alien.targetRoom!;
    const initialRoute = [...alien.route];
    expect(alien.initialTargetRoom).toBe(initialTarget);

    const otherRooms = ([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).filter(
      (r) => r !== currentRoom && r !== initialTarget,
    );
    const roomA = otherRooms[0];
    const roomB = otherRooms[1];

    // Current room is rejected without spending an op
    expect(redirectAlien(state, alien.id, currentRoom).ok).toBe(false);
    expect(state.operationsUsed).toBe(0);

    // Dragging to the already-assigned initial target is rejected without spending an op
    const sameInitialRes = redirectAlien(state, alien.id, initialTarget);
    expect(sameInitialRes.ok).toBe(false);
    expect(sameInitialRes.reason).toBe('すでに行き先に指定済みです');
    expect(state.operationsUsed).toBe(0);

    // Initial -> roomA consumes 1 operation
    const firstRes = redirectAlien(state, alien.id, roomA);
    expect(firstRes.ok).toBe(true);
    expect(firstRes.opDelta).toBe(1);
    expect(alien.targetRoom).toBe(roomA);
    expect(alien.redirectedThisTurn).toBe(true);
    expect(state.operationsUsed).toBe(1);

    // Dropping on roomA again is rejected without spending an op
    const duplicateRes = redirectAlien(state, alien.id, roomA);
    expect(duplicateRes.ok).toBe(false);
    expect(duplicateRes.reason).toBe('すでに行き先に指定済みです');
    expect(state.operationsUsed).toBe(1);

    // roomA -> roomB (still different from initialTarget) costs 0 extra operations (net remains 1)
    const secondRes = redirectAlien(state, alien.id, roomB);
    expect(secondRes.ok).toBe(true);
    expect(secondRes.opDelta).toBe(0);
    expect(alien.targetRoom).toBe(roomB);
    expect(alien.redirectedThisTurn).toBe(true);
    expect(state.operationsUsed).toBe(1);
    expect(alien.route[0]).toBe(currentRoom);
    expect(alien.route[alien.route.length - 1]).toBe(roomB);

    // roomB -> initialTarget refunds 1 operation (net becomes 0) and restores initialRoute
    const restoreRes = redirectAlien(state, alien.id, initialTarget);
    expect(restoreRes.ok).toBe(true);
    expect(restoreRes.opDelta).toBe(-1);
    expect(alien.targetRoom).toBe(initialTarget);
    expect(alien.redirectedThisTurn).toBe(false);
    expect(alien.route).toEqual(initialRoute);
    expect(state.operationsUsed).toBe(0);

    // Redirecting again from initialTarget -> roomA consumes 1 operation again
    const againRes = redirectAlien(state, alien.id, roomA);
    expect(againRes.ok).toBe(true);
    expect(againRes.opDelta).toBe(1);
    expect(state.operationsUsed).toBe(1);

    // Next turn locks in spent ops and resets initialTargetRoom & redirectedThisTurn
    assignTurnDestinations(state);
    expect(alien.redirectedThisTurn).toBe(false);
    expect(alien.initialTargetRoom).toBe(alien.targetRoom);
    expect(state.operationsUsed).toBe(1);
  });

  it('allows re-redirecting and refunding an already-redirected alien even at maxOperations (10/10)', () => {
    const state = createInitialPuzzleState('playing');
    state.operationsUsed = 9;
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 1,
        alerted: false,
        newlyBorn: false,
        targetRoom: 3,
        initialTargetRoom: 3,
        route: [1, 2, 3],
        initialRoute: [1, 2, 3],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
      {
        id: 'a2',
        kind: 'alien',
        room: 7,
        alerted: false,
        newlyBorn: false,
        targetRoom: 9,
        initialTargetRoom: 9,
        route: [7, 8, 9],
        initialRoute: [7, 8, 9],
        alienOrder: 2,
        redirectedThisTurn: false,
      },
    ];

    // Spend the 10th op redirecting a1 from 3 -> 2
    expect(redirectAlien(state, 'a1', 2)).toMatchObject({ ok: true, opDelta: 1 });
    expect(state.operationsUsed).toBe(10);

    // Unredirected alien a2 cannot spend a new op at 10/10
    const blockedA2 = redirectAlien(state, 'a2', 8);
    expect(blockedA2.ok).toBe(false);
    expect(blockedA2.reason).toBe('操作回数が上限（10回）です');
    expect(state.operationsUsed).toBe(10);

    // Already-redirected alien a1 CAN change from 2 -> 4 at 10/10 (0 extra ops)
    expect(redirectAlien(state, 'a1', 4)).toMatchObject({ ok: true, opDelta: 0 });
    expect(state.operationsUsed).toBe(10);
    expect(state.characters[0].targetRoom).toBe(4);

    // Already-redirected alien a1 CAN return to initial 3 at 10/10 (refunds 1 op -> 9/10)
    expect(redirectAlien(state, 'a1', 3)).toMatchObject({ ok: true, opDelta: -1 });
    expect(state.operationsUsed).toBe(9);
    expect(state.characters[0].targetRoom).toBe(3);
    expect(state.characters[0].redirectedThisTurn).toBe(false);

    // Now a2 can use the freed op!
    expect(redirectAlien(state, 'a2', 8)).toMatchObject({ ok: true, opDelta: 1 });
    expect(state.operationsUsed).toBe(10);
  });

  it('handles invasion (>= humans), adjacent alert propagation, and birth (0 aliens, 2 humans)', () => {
    const state = createInitialPuzzleState('playing');
    state.characters = [
      { id: 'a1', kind: 'alien', room: 5, alerted: false, newlyBorn: false, targetRoom: 5, initialTargetRoom: 5, route: [5], alienOrder: 1, redirectedThisTurn: false },
      { id: 'h1', kind: 'human', room: 5, alerted: false, newlyBorn: false, targetRoom: 5, initialTargetRoom: 5, route: [5], alienOrder: 0, redirectedThisTurn: false },
      { id: 'h2', kind: 'human', room: 2, alerted: false, newlyBorn: false, targetRoom: 2, initialTargetRoom: 2, route: [2], alienOrder: 0, redirectedThisTurn: false },
      { id: 'h3', kind: 'human', room: 9, alerted: false, newlyBorn: false, targetRoom: 9, initialTargetRoom: 9, route: [9], alienOrder: 0, redirectedThisTurn: false },
      { id: 'h4', kind: 'human', room: 9, alerted: false, newlyBorn: false, targetRoom: 9, initialTargetRoom: 9, route: [9], alienOrder: 0, redirectedThisTurn: false },
    ];

    const res = evaluateResultPhase(state);
    expect(res.invadedRooms).toEqual([5]);
    expect(res.convertedCharIds).toEqual(['h1']);
    expect(res.newlyAlertedIds).toEqual(['h2']); // Room 2 is adjacent to Room 5
    expect(res.birthRooms).toEqual([9]); // Room 9 has 0 aliens & 2 humans
    expect(res.bornCharIds).toHaveLength(1);
    expect(res.outcome).toBe('none');
  });

  it('alerted human places persistent trap on first crossed road; first alien triggers and consumes it', () => {
    const state = createInitialPuzzleState('playing');
    state.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: true, newlyBorn: false, targetRoom: 3, initialTargetRoom: 3, route: [1, 2, 3], alienOrder: 0, redirectedThisTurn: false },
      { id: 'a1', kind: 'alien', room: 2, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [2, 1], alienOrder: 1, redirectedThisTurn: false },
      { id: 'a2', kind: 'alien', room: 2, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [2, 1], alienOrder: 2, redirectedThisTurn: false },
    ];

    const plan = resolveMovementPhase(state);
    // Human crossed 1->2 first, placing trap on 1-2
    expect(plan.humanPlans[0].steps[0].placedTrapOn).toBe('1-2');
    // Alien 1 hit trap on 1-2 and disappeared
    expect(plan.alienPlans[0].eliminated).toBe(true);
    // Alien 2 passed safely after trap was consumed
    expect(plan.alienPlans[1].eliminated).toBe(false);
    expect(plan.alienPlans[1].finalRoom).toBe(1);
    expect(state.traps.size).toBe(0);
    expect(state.characters.some((c) => c.id === 'a1')).toBe(false);
    expect(state.characters.some((c) => c.id === 'a2')).toBe(true);
  });

  it('detects victory when 0 humans remain and defeat at end of turn 4 when humans >= 1', () => {
    const winState = createInitialPuzzleState('playing');
    winState.characters = [
      { id: 'a1', kind: 'alien', room: 1, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [1], alienOrder: 1, redirectedThisTurn: false },
    ];
    expect(evaluateResultPhase(winState).outcome).toBe('victory');

    const loseState = createInitialPuzzleState('playing');
    loseState.turn = 4;
    loseState.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [1], alienOrder: 0, redirectedThisTurn: false },
    ];
    expect(evaluateResultPhase(loseState).outcome).toBe('defeat');
  });

  it('finds valid orthogonal shortest paths', () => {
    const path = findShortestPath(1, 9);
    expect(path[0]).toBe(1);
    expect(path[path.length - 1]).toBe(9);
    expect(path).toHaveLength(5);
  });

  it('toggles road blockade off to cancel and refunds 1 operation even when at maxOperations', () => {
    const state = createInitialPuzzleState('playing');
    state.operationsUsed = 9;

    const k = roadKey(1, 2);
    const blockedRes = toggleRoadBlock(state, k);
    expect(blockedRes.ok).toBe(true);
    expect(blockedRes.blocked).toBe(true);
    expect(state.blockedRoads.has(k)).toBe(true);
    expect(state.operationsUsed).toBe(10);

    // At maxOperations (10/10), blocking a different road fails
    const otherRes = toggleRoadBlock(state, roadKey(2, 3));
    expect(otherRes.ok).toBe(false);
    expect(state.operationsUsed).toBe(10);

    // Clicking the already-blocked road cancels it and refunds 1 operation
    const unblockedRes = toggleRoadBlock(state, k);
    expect(unblockedRes.ok).toBe(true);
    expect(unblockedRes.blocked).toBe(false);
    expect(state.blockedRoads.has(k)).toBe(false);
    expect(state.operationsUsed).toBe(9);
  });

  it('predicts effective human destinations and breeding rooms dynamically on roadblock and alien redirect', () => {
    const state = createInitialPuzzleState('playing');
    state.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 3, initialTargetRoom: 3, route: [1, 2, 3], alienOrder: 0, redirectedThisTurn: false },
      { id: 'h2', kind: 'human', room: 5, alerted: false, newlyBorn: false, targetRoom: 2, initialTargetRoom: 2, route: [5, 2], alienOrder: 0, redirectedThisTurn: false },
      { id: 'a1', kind: 'alien', room: 7, alerted: false, newlyBorn: false, targetRoom: 9, initialTargetRoom: 9, route: [7, 8, 9], alienOrder: 1, redirectedThisTurn: false },
    ];

    // Initially h1 -> 3, h2 -> 2, a1 -> 9 => no breeding
    const pred0 = predictThinkingTurn(state);
    expect(pred0.humanEffectiveRooms.get('h1')).toBe(3);
    expect(pred0.humanEffectiveRooms.get('h2')).toBe(2);
    expect(pred0.birthRooms.size).toBe(0);
    expect(pred0.breedingHumanIds.size).toBe(0);

    // Block road 2-3 => h1 stops at room 2, joining h2 at room 2 (0 aliens, 2 humans => breeding!)
    toggleRoadBlock(state, roadKey(2, 3));
    const pred1 = predictThinkingTurn(state);
    expect(pred1.humanEffectiveRooms.get('h1')).toBe(2);
    expect(pred1.birthRooms.has(2)).toBe(true);
    expect(pred1.breedingHumanIds.has('h1')).toBe(true);
    expect(pred1.breedingHumanIds.has('h2')).toBe(true);

    const routeSplit = getEffectiveHumanRoute(state.characters[0], state.blockedRoads);
    expect(routeSplit.effectiveRoom).toBe(2);
    expect(routeSplit.reachableRoute).toEqual([1, 2]);
    expect(routeSplit.blockedTail).toEqual([2, 3]);

    // Redirect alien to room 2 => room 2 now has 1 alien + 2 humans => breeding cancelled!
    expect(redirectAlien(state, 'a1', 2).ok).toBe(true);
    expect(state.characters[2].redirectedThisTurn).toBe(true);
    const pred2 = predictThinkingTurn(state);
    expect(pred2.birthRooms.size).toBe(0);
    expect(pred2.breedingHumanIds.size).toBe(0);

    // Redirect alien away to room 8 => breeding resumes at room 2
    expect(redirectAlien(state, 'a1', 8).ok).toBe(true);
    const pred3 = predictThinkingTurn(state);
    expect(pred3.birthRooms.has(2)).toBe(true);
    expect(pred3.breedingHumanIds.size).toBe(2);

    // Unblock road 2-3 => h1 returns to destination 3 => breeding stops again
    toggleRoadBlock(state, roadKey(2, 3));
    const pred4 = predictThinkingTurn(state);
    expect(pred4.humanEffectiveRooms.get('h1')).toBe(3);
    expect(pred4.birthRooms.size).toBe(0);
    expect(pred4.breedingHumanIds.size).toBe(0);
  });

  it('accounts for traps eliminating aliens when predicting breeding rooms', () => {
    const state = createInitialPuzzleState('playing');
    state.traps.add(roadKey(7, 4));
    state.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 2, initialTargetRoom: 2, route: [1, 2], alienOrder: 0, redirectedThisTurn: false },
      { id: 'h2', kind: 'human', room: 3, alerted: false, newlyBorn: false, targetRoom: 2, initialTargetRoom: 2, route: [3, 2], alienOrder: 0, redirectedThisTurn: false },
      { id: 'a1', kind: 'alien', room: 7, alerted: false, newlyBorn: false, targetRoom: 2, initialTargetRoom: 2, route: [7, 4, 1, 2], alienOrder: 1, redirectedThisTurn: false },
    ];

    const pred = predictThinkingTurn(state);
    // Alien is eliminated by trap on 7-4 before reaching room 2, so room 2 still breeds!
    expect(pred.eliminatedAlienIds.has('a1')).toBe(true);
    expect(pred.birthRooms.has(2)).toBe(true);
    expect(pred.breedingHumanIds.has('h1')).toBe(true);
    expect(pred.breedingHumanIds.has('h2')).toBe(true);
  });

  it('resolves simultaneous movement step-by-step so earlier-step alien triggers trap before later-step lower-order alien', () => {
    const state = createInitialPuzzleState('playing');
    state.traps.add(roadKey(2, 3));
    state.characters = [
      // a1 (order 1) reaches road 2-3 on step 1 (1->2->3)
      { id: 'a1', kind: 'alien', room: 1, alerted: false, newlyBorn: false, targetRoom: 3, initialTargetRoom: 3, route: [1, 2, 3], alienOrder: 1, redirectedThisTurn: false },
      // a2 (order 2) reaches road 2-3 on step 0 (2->3)
      { id: 'a2', kind: 'alien', room: 2, alerted: false, newlyBorn: false, targetRoom: 3, initialTargetRoom: 3, route: [2, 3], alienOrder: 2, redirectedThisTurn: false },
    ];

    const pred = predictThinkingTurn(state);
    expect(pred.eliminatedAlienIds.has('a2')).toBe(true);
    expect(pred.eliminatedAlienIds.has('a1')).toBe(false);

    const plan = resolveMovementPhase(state);
    const planA1 = plan.alienPlans.find((p) => p.charId === 'a1')!;
    const planA2 = plan.alienPlans.find((p) => p.charId === 'a2')!;
    expect(planA2.eliminated).toBe(true);
    expect(planA1.eliminated).toBe(false);
    expect(planA1.finalRoom).toBe(3);
    expect(state.traps.size).toBe(0);
  });

  it('consumes +1 op when changing alien route even to the same initial destination, and refunds when restored to initial route', () => {
    const state = createInitialPuzzleState('playing');
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 1,
        alerted: false,
        newlyBorn: false,
        targetRoom: 5,
        initialTargetRoom: 5,
        route: [1, 2, 5],
        initialRoute: [1, 2, 5],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    // Dragging the exact same initial route is rejected with 0 op cost
    const sameRoute = redirectAlien(state, 'a1', 5, [1, 2, 5]);
    expect(sameRoute.ok).toBe(false);
    expect(state.operationsUsed).toBe(0);

    // Invalid non-adjacent route is rejected
    const invalidRoute = redirectAlien(state, 'a1', 5, [1, 5]);
    expect(invalidRoute.ok).toBe(false);
    expect(state.operationsUsed).toBe(0);

    // Changing route to [1, 4, 5] (same destination 5!) consumes +1 operation
    const detourRes = redirectAlien(state, 'a1', 5, [1, 4, 5]);
    expect(detourRes).toMatchObject({ ok: true, opDelta: 1 });
    expect(state.operationsUsed).toBe(1);
    expect(state.characters[0].targetRoom).toBe(5);
    expect(state.characters[0].route).toEqual([1, 4, 5]);
    expect(state.characters[0].redirectedThisTurn).toBe(true);

    // Changing to another detour [1, 2, 3, 6, 5] costs 0 extra ops (net stays 1)
    const longerDetour = redirectAlien(state, 'a1', 5, [1, 2, 3, 6, 5]);
    expect(longerDetour).toMatchObject({ ok: true, opDelta: 0 });
    expect(state.operationsUsed).toBe(1);
    expect(state.characters[0].route).toEqual([1, 2, 3, 6, 5]);

    // Restoring exact initial route [1, 2, 5] refunds 1 operation
    const restoreRes = redirectAlien(state, 'a1', 5, [1, 2, 5]);
    expect(restoreRes).toMatchObject({ ok: true, opDelta: -1 });
    expect(state.operationsUsed).toBe(0);
    expect(state.characters[0].redirectedThisTurn).toBe(false);
    expect(state.characters[0].route).toEqual([1, 2, 5]);
  });

  it('respects maxOperations when modifying route-only changes and allows refund at 10/10', () => {
    const state = createInitialPuzzleState('playing');
    state.operationsUsed = 9;
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 1,
        alerted: false,
        newlyBorn: false,
        targetRoom: 5,
        initialTargetRoom: 5,
        route: [1, 2, 5],
        initialRoute: [1, 2, 5],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
      {
        id: 'a2',
        kind: 'alien',
        room: 9,
        alerted: false,
        newlyBorn: false,
        targetRoom: 5,
        initialTargetRoom: 5,
        route: [9, 8, 5],
        initialRoute: [9, 8, 5],
        alienOrder: 2,
        redirectedThisTurn: false,
      },
    ];

    // Spend 10th op changing a1's route to [1, 4, 5] (destination stays 5)
    expect(redirectAlien(state, 'a1', 5, [1, 4, 5])).toMatchObject({ ok: true, opDelta: 1 });
    expect(state.operationsUsed).toBe(10);

    // a2 cannot change route at 10/10
    const blockedA2 = redirectAlien(state, 'a2', 5, [9, 6, 5]);
    expect(blockedA2.ok).toBe(false);
    expect(blockedA2.reason).toBe('操作回数が上限（10回）です');

    // a1 CAN still change its route again or restore initial route at 10/10
    expect(redirectAlien(state, 'a1', 5, [1, 2, 3, 6, 5])).toMatchObject({ ok: true, opDelta: 0 });
    expect(state.operationsUsed).toBe(10);

    expect(redirectAlien(state, 'a1', 5, [1, 2, 5])).toMatchObject({ ok: true, opDelta: -1 });
    expect(state.operationsUsed).toBe(9);
  });

  it('advances, backtracks, resets, and interpolates orthogonal drag paths cleanly', () => {
    let path = advanceDragPath([1], 2, 1);
    expect(path).toEqual([1, 2]);
    path = advanceDragPath(path, 5, 1);
    expect(path).toEqual([1, 2, 5]);
    path = advanceDragPath(path, 4, 1);
    expect(path).toEqual([1, 2, 5, 4]);
    expect(isValidRoute(path, 1, 4)).toBe(true);

    // Backtrack one step to 5
    path = advanceDragPath(path, 5, 1);
    expect(path).toEqual([1, 2, 5]);

    // Backtrack further to 2
    path = advanceDragPath(path, 2, 1);
    expect(path).toEqual([1, 2]);

    // Dragging back to start resets to [1]
    path = advanceDragPath(path, 1, 1);
    expect(path).toEqual([1]);

    // Skipping a room (1 -> 3) inserts orthogonal bridge room 2
    expect(advanceDragPath([1], 3, 1)).toEqual([1, 2, 3]);

    // Diagonal jump (1 -> 5) uses scorer to pick intermediate room (4 over 2)
    const diag = advanceDragPath([1], 5, 1, (r) => (r === 4 ? 1 : 10));
    expect(diag).toEqual([1, 4, 5]);
    expect(isValidRoute(diag, 1, 5)).toBe(true);
  });

  it('uses custom alien route to avoid trapped roads during prediction and movement', () => {
    const state = createInitialPuzzleState('playing');
    state.traps.add(roadKey(1, 2));
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 1,
        alerted: false,
        newlyBorn: false,
        targetRoom: 5,
        initialTargetRoom: 5,
        route: [1, 2, 5],
        initialRoute: [1, 2, 5],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    // Before rerouting, alien hits trap on 1-2
    expect(predictThinkingTurn(state).eliminatedAlienIds.has('a1')).toBe(true);

    // Reroute via 1 -> 4 -> 5 (same destination 5, safe path!)
    const res = redirectAlien(state, 'a1', 5, [1, 4, 5]);
    expect(res).toMatchObject({ ok: true, opDelta: 1 });
    expect(predictThinkingTurn(state).eliminatedAlienIds.has('a1')).toBe(false);

    const plan = resolveMovementPhase(state);
    expect(plan.alienPlans[0].eliminated).toBe(false);
    expect(plan.alienPlans[0].finalRoom).toBe(5);
    expect(state.traps.has(roadKey(1, 2))).toBe(true);
  });

  it('guarantees every generated Turn 1 board is solvable in <= 3 operations without breeding and with an invasion', () => {
    const sampleCount = 500;
    const t0 = performance.now();

    for (let i = 0; i < sampleCount; i++) {
      const state = createInitialPuzzleState('playing');
      const solution = findTurn1Solution(state, 3);
      expect(solution).not.toBeNull();
      expect(solution!.opsUsed).toBeLessThanOrEqual(3);

      for (const rk of solution!.blockedRoads) {
        expect(blockRoad(state, rk).ok).toBe(true);
      }
      if (solution!.alienTarget !== null) {
        const alien = state.characters.find((c) => c.kind === 'alien')!;
        expect(redirectAlien(state, alien.id, solution!.alienTarget).ok).toBe(true);
      }

      expect(state.operationsUsed).toBe(solution!.opsUsed);
      expect(state.operationsUsed).toBeLessThanOrEqual(3);
      expect(predictThinkingTurn(state).birthRooms.size).toBe(0);

      resolveMovementPhase(state);
      const outcome = evaluateResultPhase(state);
      expect(outcome.birthRooms).toHaveLength(0);
      expect(outcome.invadedRooms.length).toBeGreaterThanOrEqual(1);
    }

    const elapsedMs = performance.now() - t0;
    // Generating + solving 500 boards should stay well under a couple hundred ms
    expect(elapsedMs).toBeLessThan(1500);
  });

  it('returns null from findTurn1Solution when a Turn 1 board has no <= 3 op solution', () => {
    const state = createInitialPuzzleState('playing');
    const humans: Array<{ room: RoomId; target: RoomId; route: RoomId[] }> = [
      { room: 1, target: 7, route: [1, 4, 7] },
      { room: 2, target: 3, route: [2, 3] },
      { room: 6, target: 7, route: [6, 9, 8, 7] },
      { room: 9, target: 6, route: [9, 6] },
      { room: 8, target: 1, route: [8, 5, 4, 1] },
      { room: 4, target: 1, route: [4, 1] },
      { room: 3, target: 4, route: [3, 6, 5, 4] },
      { room: 5, target: 6, route: [5, 6] },
    ];
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 7,
        alerted: false,
        newlyBorn: false,
        targetRoom: 6,
        initialTargetRoom: 6,
        route: [7, 4, 5, 6],
        initialRoute: [7, 4, 5, 6],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
      ...humans.map((h, idx) => ({
        id: `h${idx + 1}`,
        kind: 'human' as const,
        room: h.room,
        alerted: false,
        newlyBorn: false,
        targetRoom: h.target,
        initialTargetRoom: h.target,
        route: h.route,
        initialRoute: h.route,
        alienOrder: 0,
        redirectedThisTurn: false,
      })),
    ];

    expect(findTurn1Solution(state, 3)).toBeNull();
  });
});

describe('Survival Strategy Mode Rules', () => {
  it('initializes with 3 alerted humans and 6 aliens, 1 per room, in survival mode (3 turns, 5 ops)', () => {
    const state = createInitialPuzzleState('playing', 'survival');
    expect(state.mode).toBe('survival');
    expect(state.turn).toBe(1);
    expect(state.maxTurns).toBe(3);
    expect(state.maxOperations).toBe(5);
    expect(state.operationsUsed).toBe(0);
    expect(state.characters).toHaveLength(9);

    // Ensure Invasion Strategy remains 4 turns and 10 operations
    const invasionState = createInitialPuzzleState('playing', 'invasion');
    expect(invasionState.maxTurns).toBe(4);
    expect(invasionState.maxOperations).toBe(10);

    const humans = state.characters.filter((c) => c.kind === 'human');
    const aliens = state.characters.filter((c) => c.kind === 'alien');
    expect(humans).toHaveLength(3);
    expect(aliens).toHaveLength(6);
    expect(humans.every((h) => h.alerted && !h.newlyBorn)).toBe(true);
    expect(aliens.every((a) => !a.alerted && !a.newlyBorn)).toBe(true);

    const rooms = new Set(state.characters.map((c) => c.room));
    expect(rooms.size).toBe(9);
  });

  it('enforces 5-operation cap in survival mode and allows refunding a roadblock at 5/5', () => {
    const state = createInitialPuzzleState('playing', 'survival');
    const roads = [
      roadKey(1, 2),
      roadKey(2, 3),
      roadKey(4, 5),
      roadKey(5, 6),
      roadKey(7, 8),
    ];
    for (const rk of roads) {
      expect(blockRoad(state, rk).ok).toBe(true);
    }
    expect(state.operationsUsed).toBe(5);

    const overCap = blockRoad(state, roadKey(8, 9));
    expect(overCap.ok).toBe(false);
    expect(overCap.reason).toBe('操作回数が上限（5回）です');
    expect(state.operationsUsed).toBe(5);

    // Unblocking an already-blocked road refunds 1 operation even at 5/5
    const unblocked = toggleRoadBlock(state, roads[0]);
    expect(unblocked).toMatchObject({ ok: true, blocked: false });
    expect(state.operationsUsed).toBe(4);
  });

  it('disables direct destination control of both humans and aliens in survival mode (roadblocks only)', () => {
    expect(getControllableKind('survival')).toBeNull();
    expect(getControllableKind('invasion')).toBe('alien');

    const state = createInitialPuzzleState('playing', 'survival');
    state.characters = [
      {
        id: 'h1',
        kind: 'human',
        room: 1,
        alerted: true,
        newlyBorn: false,
        targetRoom: 5,
        initialTargetRoom: 5,
        route: [1, 2, 5],
        initialRoute: [1, 2, 5],
        alienOrder: 0,
        redirectedThisTurn: false,
      },
      {
        id: 'a1',
        kind: 'alien',
        room: 9,
        alerted: false,
        newlyBorn: false,
        targetRoom: 6,
        initialTargetRoom: 6,
        route: [9, 6],
        initialRoute: [9, 6],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    // Cannot redirect aliens in survival mode
    expect(redirectAlien(state, 'a1', 8).ok).toBe(false);
    expect(state.characters[1].targetRoom).toBe(6);
    expect(state.characters[1].route).toEqual([9, 6]);
    expect(state.operationsUsed).toBe(0);

    // Cannot redirect humans in survival mode either (roadblocks only)
    expect(redirectHuman(state, 'h1', 3).ok).toBe(false);
    expect(redirectHuman(state, 'h1', 5, [1, 4, 5]).ok).toBe(false);
    expect(state.characters[0].targetRoom).toBe(5);
    expect(state.characters[0].route).toEqual([1, 2, 5]);
    expect(state.characters[0].redirectedThisTurn).toBe(false);
    expect(state.operationsUsed).toBe(0);

    // Roadblocks are the sole player control and consume/refund 1 op
    const blockRes = toggleRoadBlock(state, roadKey(6, 9));
    expect(blockRes).toMatchObject({ ok: true, blocked: true });
    expect(state.operationsUsed).toBe(1);
    const unblockRes = toggleRoadBlock(state, roadKey(6, 9));
    expect(unblockRes).toMatchObject({ ok: true, blocked: false });
    expect(state.operationsUsed).toBe(0);
  });

  it('roadblocks stop humans (including alerted humans) in survival mode while aliens ignore roadblocks', () => {
    const state = createInitialPuzzleState('playing', 'survival');
    state.characters = [
      {
        id: 'h1',
        kind: 'human',
        room: 5,
        alerted: true,
        newlyBorn: false,
        targetRoom: 4,
        initialTargetRoom: 4,
        route: [5, 4],
        initialRoute: [5, 4],
        alienOrder: 0,
        redirectedThisTurn: false,
      },
      {
        id: 'h2',
        kind: 'human',
        room: 1,
        alerted: true,
        newlyBorn: false,
        targetRoom: 3,
        initialTargetRoom: 3,
        route: [1, 2, 3],
        initialRoute: [1, 2, 3],
        alienOrder: 0,
        redirectedThisTurn: false,
      },
      {
        id: 'a1',
        kind: 'alien',
        room: 4,
        alerted: false,
        newlyBorn: false,
        targetRoom: 6,
        initialTargetRoom: 6,
        route: [4, 5, 6],
        initialRoute: [4, 5, 6],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    // Block 4-5 (blocks h1 on step 0, but a1 ignores it on step 0) and 2-3 (blocks h2 on step 1)
    expect(blockRoad(state, roadKey(4, 5)).ok).toBe(true);
    expect(blockRoad(state, roadKey(2, 3)).ok).toBe(true);

    const pred = predictThinkingTurn(state);
    expect(pred.humanEffectiveRooms.get('h1')).toBe(5);
    expect(pred.humanEffectiveRooms.get('h2')).toBe(2);
    expect(pred.alienEffectiveRooms.get('a1')).toBe(6);

    const plan = resolveMovementPhase(state);
    const planH1 = plan.humanPlans.find((p) => p.charId === 'h1')!;
    const planH2 = plan.humanPlans.find((p) => p.charId === 'h2')!;
    const planA1 = plan.alienPlans.find((p) => p.charId === 'a1')!;

    // Alerted human h1 is blocked on step 0 (5->4), bounces back to 5, and places NO trap on 4-5
    expect(planH1.finalRoom).toBe(5);
    expect(planH1.steps).toEqual([{ from: 5, to: 4, blocked: true }]);
    expect(state.traps.has('4-5')).toBe(false);

    // Alerted human h2 crosses 1->2 (laying trap on 1-2), then hits blocked 2->3 and stops at 2
    expect(planH2.finalRoom).toBe(2);
    expect(planH2.steps[0]).toMatchObject({ from: 1, to: 2, blocked: false, placedTrapOn: '1-2' });
    expect(planH2.steps[1]).toEqual({ from: 2, to: 3, blocked: true });
    expect(state.traps.has('1-2')).toBe(true);
    expect(state.traps.has('2-3')).toBe(false);

    // Alien a1 ignores blocked 4->5 and reaches room 6 normally
    expect(planA1.finalRoom).toBe(6);
    expect(planA1.steps).toEqual([
      { from: 4, to: 5 },
      { from: 5, to: 6 },
    ]);
  });

  it('in survival mode, alien ignores roadblock even when road is also mined, triggering the mine', () => {
    const state = createInitialPuzzleState('playing', 'survival');
    state.traps.add(roadKey(4, 5));
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 4,
        alerted: false,
        newlyBorn: false,
        targetRoom: 6,
        initialTargetRoom: 6,
        route: [4, 5, 6],
        initialRoute: [4, 5, 6],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    expect(blockRoad(state, roadKey(4, 5)).ok).toBe(true);

    const pred = predictThinkingTurn(state);
    expect(pred.eliminatedAlienIds.has('a1')).toBe(true);

    const plan = resolveMovementPhase(state);
    expect(plan.alienPlans[0].eliminated).toBe(true);
    expect(plan.alienPlans[0].steps).toEqual([
      { from: 4, to: 5, triggeredTrapOn: '4-5' },
    ]);
    expect(state.traps.size).toBe(0);
  });

  it('roadblocks stop alerted humans in invasion mode while aliens ignore roadblocks', () => {
    const state = createInitialPuzzleState('playing', 'invasion');
    state.characters = [
      {
        id: 'h1',
        kind: 'human',
        room: 5,
        alerted: true,
        newlyBorn: false,
        targetRoom: 4,
        initialTargetRoom: 4,
        route: [5, 4],
        initialRoute: [5, 4],
        alienOrder: 0,
        redirectedThisTurn: false,
      },
      {
        id: 'h2',
        kind: 'human',
        room: 1,
        alerted: true,
        newlyBorn: false,
        targetRoom: 3,
        initialTargetRoom: 3,
        route: [1, 2, 3],
        initialRoute: [1, 2, 3],
        alienOrder: 0,
        redirectedThisTurn: false,
      },
      {
        id: 'a1',
        kind: 'alien',
        room: 7,
        alerted: false,
        newlyBorn: false,
        targetRoom: 9,
        initialTargetRoom: 9,
        route: [7, 8, 9],
        initialRoute: [7, 8, 9],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    expect(blockRoad(state, roadKey(4, 5)).ok).toBe(true);
    expect(blockRoad(state, roadKey(2, 3)).ok).toBe(true);
    expect(blockRoad(state, roadKey(7, 8)).ok).toBe(true);

    const pred = predictThinkingTurn(state);
    expect(pred.humanEffectiveRooms.get('h1')).toBe(5);
    expect(pred.humanEffectiveRooms.get('h2')).toBe(2);
    expect(pred.alienEffectiveRooms.get('a1')).toBe(9);

    const plan = resolveMovementPhase(state);
    expect(plan.humanPlans.find((p) => p.charId === 'h1')!.finalRoom).toBe(5);
    expect(plan.humanPlans.find((p) => p.charId === 'h2')!.finalRoom).toBe(2);
    expect(state.traps.has('4-5')).toBe(false);
    expect(state.traps.has('1-2')).toBe(true);
    expect(plan.alienPlans[0].finalRoom).toBe(9);
  });

  it('survival alien AI avoids already-placed mines whenever a safe route exists', () => {
    const state = createInitialPuzzleState('playing', 'survival');
    // Isolate room 2 completely with mines, and put mines on 1-2, 2-3, 2-5
    state.traps = new Set([roadKey(1, 2), roadKey(2, 3), roadKey(2, 5)]);
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 1,
        alerted: false,
        newlyBorn: false,
        targetRoom: null,
        initialTargetRoom: null,
        route: [1],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
      {
        id: 'h1',
        kind: 'human',
        room: 9,
        alerted: true,
        newlyBorn: false,
        targetRoom: null,
        initialTargetRoom: null,
        route: [9],
        alienOrder: 0,
        redirectedThisTurn: false,
      },
    ];

    for (let i = 0; i < 40; i++) {
      assignTurnDestinations(state);
      const alien = state.characters[0];
      expect(alien.targetRoom).not.toBeNull();
      expect(alien.targetRoom).not.toBe(1);
      expect(alien.targetRoom).not.toBe(2);
      expect(isValidRoute(alien.route, 1, alien.targetRoom!)).toBe(true);
      for (let step = 0; step < alien.route.length - 1; step++) {
        expect(state.traps.has(roadKey(alien.route[step], alien.route[step + 1]))).toBe(false);
      }
    }
  });

  it('survival alien AI handles boxed-in mines gracefully without crashing when all exits have mines', () => {
    const state = createInitialPuzzleState('playing', 'survival');
    // Alien at room 1, both exits 1-2 and 1-4 are mined
    state.traps = new Set([roadKey(1, 2), roadKey(1, 4)]);
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 1,
        alerted: false,
        newlyBorn: false,
        targetRoom: null,
        initialTargetRoom: null,
        route: [1],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    for (let i = 0; i < 20; i++) {
      assignTurnDestinations(state);
      const alien = state.characters[0];
      expect(alien.targetRoom).not.toBeNull();
      expect(alien.targetRoom).not.toBe(1);
      expect(isValidRoute(alien.route, 1, alien.targetRoom!)).toBe(true);
      // After leaving room 1 across one forced mine, it should not cross the other mine
      let trapsCrossed = 0;
      for (let step = 0; step < alien.route.length - 1; step++) {
        if (state.traps.has(roadKey(alien.route[step], alien.route[step + 1]))) {
          trapsCrossed++;
        }
      }
      expect(trapsCrossed).toBe(1);
    }
  });

  it('invasion alien AI does NOT avoid mines (remains untouched)', () => {
    const state = createInitialPuzzleState('playing', 'invasion');
    state.traps = new Set([roadKey(1, 2), roadKey(1, 4)]);
    state.characters = [
      {
        id: 'a1',
        kind: 'alien',
        room: 1,
        alerted: false,
        newlyBorn: false,
        targetRoom: null,
        initialTargetRoom: null,
        route: [1],
        alienOrder: 1,
        redirectedThisTurn: false,
      },
    ];

    assignTurnDestinations(state);
    const alien = state.characters[0];
    expect(alien.targetRoom).not.toBeNull();
    expect(isValidRoute(alien.route, 1, alien.targetRoom!)).toBe(true);
  });

  it('evaluates survival victory (humans > aliens at turn 3 or 0 aliens) and defeat (humans <= aliens at turn 3 or 0 humans)', () => {
    // Victory by eliminating all aliens on turn 1..3
    for (const turn of [1, 2, 3]) {
      const elimWin = createInitialPuzzleState('playing', 'survival');
      elimWin.turn = turn;
      elimWin.characters = [
        { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [1], alienOrder: 0, redirectedThisTurn: false },
      ];
      expect(evaluateResultPhase(elimWin).outcome).toBe('victory');
    }

    // Still ongoing on turns 1..2 if both humans and aliens remain (even when humans > aliens)
    const midTurnMoreHumans = createInitialPuzzleState('playing', 'survival');
    midTurnMoreHumans.turn = 2;
    midTurnMoreHumans.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [1], alienOrder: 0, redirectedThisTurn: false },
      { id: 'h2', kind: 'human', room: 3, alerted: false, newlyBorn: false, targetRoom: 3, initialTargetRoom: 3, route: [3], alienOrder: 0, redirectedThisTurn: false },
      { id: 'a1', kind: 'alien', room: 9, alerted: false, newlyBorn: false, targetRoom: 9, initialTargetRoom: 9, route: [9], alienOrder: 1, redirectedThisTurn: false },
    ];
    expect(evaluateResultPhase(midTurnMoreHumans).outcome).toBe('none');

    // Victory at end of turn 3 when humans outnumber aliens (2 humans > 1 alien)
    const turn3HumansWin = createInitialPuzzleState('playing', 'survival');
    turn3HumansWin.turn = 3;
    turn3HumansWin.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [1], alienOrder: 0, redirectedThisTurn: false },
      { id: 'h2', kind: 'human', room: 3, alerted: false, newlyBorn: false, targetRoom: 3, initialTargetRoom: 3, route: [3], alienOrder: 0, redirectedThisTurn: false },
      { id: 'a1', kind: 'alien', room: 9, alerted: false, newlyBorn: false, targetRoom: 9, initialTargetRoom: 9, route: [9], alienOrder: 1, redirectedThisTurn: false },
    ];
    expect(evaluateResultPhase(turn3HumansWin).outcome).toBe('victory');

    // Defeat at end of turn 3 on a tie (1 human === 1 alien)
    const turn3Tie = createInitialPuzzleState('playing', 'survival');
    turn3Tie.turn = 3;
    turn3Tie.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [1], alienOrder: 0, redirectedThisTurn: false },
      { id: 'a1', kind: 'alien', room: 9, alerted: false, newlyBorn: false, targetRoom: 9, initialTargetRoom: 9, route: [9], alienOrder: 1, redirectedThisTurn: false },
    ];
    expect(evaluateResultPhase(turn3Tie).outcome).toBe('defeat');

    // Defeat at end of turn 3 when aliens outnumber humans (1 human < 2 aliens)
    const turn3AliensOutnumber = createInitialPuzzleState('playing', 'survival');
    turn3AliensOutnumber.turn = 3;
    turn3AliensOutnumber.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 1, initialTargetRoom: 1, route: [1], alienOrder: 0, redirectedThisTurn: false },
      { id: 'a1', kind: 'alien', room: 7, alerted: false, newlyBorn: false, targetRoom: 7, initialTargetRoom: 7, route: [7], alienOrder: 1, redirectedThisTurn: false },
      { id: 'a2', kind: 'alien', room: 9, alerted: false, newlyBorn: false, targetRoom: 9, initialTargetRoom: 9, route: [9], alienOrder: 2, redirectedThisTurn: false },
    ];
    expect(evaluateResultPhase(turn3AliensOutnumber).outcome).toBe('defeat');

    // Defeat when 0 humans remain (even on turn 1)
    const defeatState = createInitialPuzzleState('playing', 'survival');
    defeatState.turn = 1;
    defeatState.characters = [
      { id: 'a1', kind: 'alien', room: 5, alerted: false, newlyBorn: false, targetRoom: 5, initialTargetRoom: 5, route: [5], alienOrder: 1, redirectedThisTurn: false },
    ];
    expect(evaluateResultPhase(defeatState).outcome).toBe('defeat');
  });

  it('survival initial alerted humans place mines on Turn 1 movement', () => {
    const state = createInitialPuzzleState('playing', 'survival');
    const initialHumans = state.characters.filter((c) => c.kind === 'human');
    expect(initialHumans).toHaveLength(3);
    expect(initialHumans.every((h) => h.alerted)).toBe(true);

    const plan = resolveMovementPhase(state);
    // Initial alerted humans attempt to lay a trap on their first crossed road
    // (at least 1 trap placed even if multiple happen to cross the same edge on step 0)
    const placedCount = plan.humanPlans.filter((p) => p.steps[0]?.placedTrapOn !== undefined).length;
    expect(placedCount).toBeGreaterThanOrEqual(1);
  });

  it('survival non-alerted (e.g. newly born) humans do not place mines until alerted near an invasion', () => {
    const state = createInitialPuzzleState('playing', 'survival');
    state.characters = [
      { id: 'h1', kind: 'human', room: 1, alerted: false, newlyBorn: false, targetRoom: 2, initialTargetRoom: 2, route: [1, 2], alienOrder: 0, redirectedThisTurn: false },
      { id: 'h2', kind: 'human', room: 5, alerted: false, newlyBorn: false, targetRoom: 5, initialTargetRoom: 5, route: [5], alienOrder: 0, redirectedThisTurn: false },
      { id: 'a1', kind: 'alien', room: 5, alerted: false, newlyBorn: false, targetRoom: 5, initialTargetRoom: 5, route: [5], alienOrder: 1, redirectedThisTurn: false },
    ];

    const plan = resolveMovementPhase(state);
    expect(plan.humanPlans[0].steps[0].placedTrapOn).toBeUndefined();
    expect(state.traps.size).toBe(0);

    // Invasion at room 5 alerts h1 at adjacent room 2
    const res = evaluateResultPhase(state);
    expect(res.invadedRooms).toEqual([5]);
    expect(res.newlyAlertedIds).toEqual(['h1']);
    expect(state.characters.find((c) => c.id === 'h1')?.alerted).toBe(true);
  });
});

