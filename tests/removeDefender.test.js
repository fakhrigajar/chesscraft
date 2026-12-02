import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, fromUci, toUci, positionKey } from '../src/services/chess.js';
import { validateStudentMove, opponentMove } from '../src/services/validation.js';
import { lessons } from '../src/data/lessons.js';
import { removeDefenderLessons } from '../src/data/removeDefender.js';

const levels = lessons.filter(p => p.theme === 'remove-defender');
// Recorded lines never need the engine; a call here would be a bug.
const noEngine = { analyze: () => { throw new Error('engine should not be needed'); } };

test('the built-in lessons are the teacher’s remove-the-defender puzzles, in order', () => {
  assert.equal(levels.length, removeDefenderLessons.length);
  assert.equal(lessons.length, levels.length, 'no other built-in lessons');
  assert.deepEqual(levels.map(p => p.number), levels.map((_, i) => 1 + i));
  assert.deepEqual(levels.map(p => p.source.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23]);
  assert.equal(new Set(lessons.map(p => p.id)).size, lessons.length);
  assert.equal(new Set(levels.map(p => positionKey(p.initialFen))).size, levels.length, 'no repeated positions');
  for (const p of levels) assert.ok(p.goal && p.title, p.id);
});

test('each remove-the-defender level completes when its recorded line is played', async () => {
  for (const puzzle of levels) {
    const game = new Chess(puzzle.initialFen);
    let studentMoves = 0, done = false;
    while (!done && game.history().length < puzzle.solution.length) {
      const uci = puzzle.solution[game.history().length];
      const result = await validateStudentMove({ fen: game.fen(), command: fromUci(uci), puzzle, studentMoves, history: game.history({ verbose: true }).map(toUci), engineService: noEngine });
      assert.equal(result.kind, 'correct', `${puzzle.id} ${uci}`);
      game.move(result.move); studentMoves++;
      if (result.complete) { done = true; break; }
      const reply = await opponentMove({ game, puzzle, studentMoves, engineService: noEngine });
      assert.equal(reply, puzzle.solution[game.history().length], `${puzzle.id} reply`);
      game.move(fromUci(reply));
      if (result.completeAfterReply === game.fen()) done = true;
    }
    assert.ok(done, `${puzzle.id} completes`);
    assert.equal(game.history().length, puzzle.solution.length, puzzle.id);
  }
});
