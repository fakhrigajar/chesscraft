import { exampleLessons } from '../fixtures/exampleLessons.js';

// Loads the example lessons as saved puzzles before any other saved puzzles,
// on every page load. Call it after a test's own puzzle seeding.
export async function seedExamples(page) {
  await page.addInitScript(examples => {
    const key = 'chesscraft.v1.puzzles', saved = JSON.parse(localStorage.getItem(key) || '[]');
    const ids = new Set(saved.map(p => p.id)), missing = examples.filter(p => !ids.has(p.id));
    if (missing.length) localStorage.setItem(key, JSON.stringify([...missing, ...saved]));
  }, exampleLessons);
}
