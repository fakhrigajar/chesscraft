import { Chess, fromUci, positionKey } from '../services/chess.js';
import { removeDefenderLessons } from './removeDefender.js';

// Adds the play data (numbers, solution map, student color) to lesson records.
export function prepareLessons(list) {
  return list.map((lesson, index) => {
    const game = new Chess(lesson.initialFen), solutionMap = {};
    for (const uci of lesson.solution) { (solutionMap[positionKey(game.fen())] ||= []).push(uci); game.move(fromUci(uci)); }
    return { ...lesson, number: index+1, studentColor: new Chess(lesson.initialFen).turn(), variations: [lesson.solution], solutionMap, recordedObjective: { ...lesson.objective }, ageGroup: '5–9', source: lesson.source || { type: 'chesscraft', author: 'Chesscraft' } };
  });
}

export const lessons = prepareLessons(removeDefenderLessons);
