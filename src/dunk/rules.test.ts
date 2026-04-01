import test from 'node:test';
import assert from 'node:assert/strict';

import { getChallengeById } from './challenges';
import { getRankForScore } from './meta';
import { evaluateShot, isChallengeComplete, nextMultiplier, scoreDelta } from './rules';

test('evaluateShot returns swish for centered clean make', () => {
  const result = evaluateShot({
    prevY: 120,
    nextY: 150,
    ballX: 74,
    ballRadius: 16,
    hoopX: 38,
    hoopY: 140,
    hoopWidth: 72,
    openingWidth: 40,
    touchedRim: false,
    touchedBoard: false,
  });

  assert.equal(result.crossedCenter, true);
  assert.equal(result.outcome, 'swish');
});

test('evaluateShot returns rim for contact make', () => {
  const result = evaluateShot({
    prevY: 120,
    nextY: 150,
    ballX: 74,
    ballRadius: 16,
    hoopX: 38,
    hoopY: 140,
    hoopWidth: 72,
    openingWidth: 40,
    touchedRim: true,
    touchedBoard: false,
  });

  assert.equal(result.outcome, 'rim');
});

test('evaluateShot returns miss when crossing outside the opening', () => {
  const result = evaluateShot({
    prevY: 120,
    nextY: 150,
    ballX: 58,
    ballRadius: 16,
    hoopX: 38,
    hoopY: 140,
    hoopWidth: 72,
    openingWidth: 40,
    touchedRim: false,
    touchedBoard: false,
  });

  assert.equal(result.outcome, 'miss');
});

test('multiplier increases on swish and caps at 4x', () => {
  let multiplier = 1;
  multiplier = nextMultiplier(multiplier, 'swish');
  multiplier = nextMultiplier(multiplier, 'swish');
  multiplier = nextMultiplier(multiplier, 'swish');
  multiplier = nextMultiplier(multiplier, 'swish');

  assert.equal(multiplier, 4);
  assert.equal(scoreDelta(3, 'swish'), 4);
});

test('rim shot resets multiplier and scores one point', () => {
  assert.equal(nextMultiplier(4, 'rim'), 1);
  assert.equal(scoreDelta(4, 'rim'), 1);
});

test('rank thresholds follow the arcade ladder', () => {
  assert.equal(getRankForScore(0), 'Beginner');
  assert.equal(getRankForScore(100), 'Novice');
  assert.equal(getRankForScore(275), 'Intermediate');
  assert.equal(getRankForScore(540), 'Master');
  assert.equal(getRankForScore(1000), 'Legend');
});

test('challenge completion uses the target score', () => {
  const challenge = getChallengeById(14);
  assert.equal(isChallengeComplete(challenge.target - 1, challenge), false);
  assert.equal(isChallengeComplete(challenge.target, challenge), true);
});
