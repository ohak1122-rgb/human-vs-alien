import { describe, expect, it } from 'vitest';
import {
  evaluateResultPhase,
  redirectAlien,
  resolveMovementPhase,
  toggleRoadBlock,
} from '../src/puzzle';
import {
  TUTORIAL_STEP_COUNT,
  createTutorialStepState,
  markTutorialStepCompleted,
  prepareTutorialNextTurn,
  refreshTutorialMeta,
} from '../src/tutorial';

describe('Interactive 5-Step Tutorial', () => {
  it('has 5 steps with minimal rooms and units', () => {
    expect(TUTORIAL_STEP_COUNT).toBe(5);
    const s1 = createTutorialStepState(0);
    const s2 = createTutorialStepState(1);
    const s3 = createTutorialStepState(2);
    const s4 = createTutorialStepState(3);
    const s5 = createTutorialStepState(4);

    expect(s1.activeRooms).toEqual([1, 2, 3]);
    expect(s2.activeRooms).toEqual([1, 2, 3]);
    expect(s3.activeRooms).toEqual([1, 2, 3]);
    expect(s4.activeRooms).toEqual([1, 2]);
    expect(s5.activeRooms).toEqual([1, 2, 3]);
  });

  it('Step 1: teaches invasion when aliens >= humans in a room', () => {
    const state = createTutorialStepState(0);
    expect(state.tutorial?.canStartMove).toBe(true);
    resolveMovementPhase(state);
    const res = evaluateResultPhase(state);

    expect(res.invadedRooms).toEqual([2]);
    expect(res.convertedCharIds.length).toBe(1);
    expect(res.humansRemaining).toBe(0);
    expect(res.aliensRemaining).toBe(2);
  });

  it('Step 2: teaches alert mode propagation and mine placement eliminating an alien', () => {
    const state = createTutorialStepState(1);
    // Turn 1: Alien + Human A invade in Room 2; Human B moves to adjacent Room 3 and becomes alerted
    resolveMovementPhase(state);
    const res1 = evaluateResultPhase(state);
    expect(res1.invadedRooms).toEqual([2]);
    expect(res1.newlyAlertedIds.length).toBe(1);

    const hasNextTurn = prepareTutorialNextTurn(state);
    expect(hasNextTurn).toBe(true);
    expect(state.turn).toBe(2);

    // Turn 2: Alerted Human B places mine on 2-3; Alien 1 steps on it and is eliminated
    const plan2 = resolveMovementPhase(state);
    const eliminated = plan2.alienPlans.filter((a) => a.eliminated);
    expect(eliminated.length).toBe(1);
    expect(state.characters.filter((c) => c.kind === 'alien').length).toBe(1);
    expect(state.characters.filter((c) => c.kind === 'human').length).toBe(1);

    const res2 = evaluateResultPhase(state);
    expect(res2.invadedRooms).toEqual([]);
    expect(prepareTutorialNextTurn(state)).toBe(false);
  });

  it('Step 3: teaches breeding when 2 humans meet with 0 aliens', () => {
    const state = createTutorialStepState(2);
    resolveMovementPhase(state);
    const res = evaluateResultPhase(state);

    expect(res.birthRooms).toEqual([2]);
    expect(res.bornCharIds.length).toBe(1);
    expect(res.humansRemaining).toBe(3);
  });

  it('Step 4: teaches roadblock stops humans while aliens pass through', () => {
    const state = createTutorialStepState(3);
    expect(state.tutorial?.canStartMove).toBe(false);
    expect(state.tutorial?.highlightRoad).toBe('1-2');

    // Block road 1-2
    const toggleRes = toggleRoadBlock(state, '1-2');
    expect(toggleRes.ok).toBe(true);
    expect(toggleRes.blocked).toBe(true);
    refreshTutorialMeta(state);
    expect(state.tutorial?.canStartMove).toBe(true);

    // Movement: human blocked in Room 1, alien crosses blocked 1-2 into Room 1
    const plan = resolveMovementPhase(state);
    expect(plan.humanPlans[0].finalRoom).toBe(1);
    expect(plan.humanPlans[0].steps[0].blocked).toBe(true);
    expect(plan.alienPlans[0].finalRoom).toBe(1);

    const res = evaluateResultPhase(state);
    expect(res.invadedRooms).toEqual([1]);
    expect(res.humansRemaining).toBe(0);
  });

  it('Step 5: teaches alien dragging in Invasion Strategy to reach Room 3', () => {
    const state = createTutorialStepState(4);
    expect(state.tutorial?.canStartMove).toBe(false);
    expect(state.tutorial?.highlightRoom).toBe(3);

    const alien = state.characters.find((c) => c.kind === 'alien')!;
    const redir = redirectAlien(state, alien.id, 3, [1, 2, 3]);
    expect(redir.ok).toBe(true);
    refreshTutorialMeta(state);
    expect(state.tutorial?.canStartMove).toBe(true);

    resolveMovementPhase(state);
    const res = evaluateResultPhase(state);
    expect(res.invadedRooms).toEqual([3]);
    expect(res.humansRemaining).toBe(0);

    markTutorialStepCompleted(state);
    expect(state.tutorial?.allCompleted).toBe(true);
    expect(state.characters.every((c) => c.targetRoom === null)).toBe(true);
  });
});
