import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { extname } from 'node:path';
import { Script, createContext } from 'node:vm';

registerHooks({
  resolve(specifier, context, nextResolve) {
    const resolvedSpecifier =
      specifier.startsWith('.') && !extname(specifier) ? specifier + '.ts' : specifier;
    return nextResolve(resolvedSpecifier, context);
  },
});

const { parseTimeInput } = await import('./React/src/timeInput.ts');
const { checkAvailability } = await import('./React/src/availability.ts');
const { ROOMS } = await import('./React/src/data.ts');
const exportedApp = JSON.parse(readFileSync(new URL('./Appsmith/SmartCampus.json', import.meta.url), 'utf8'));
const widget = exportedApp.pageList[0].unpublishedPage.layouts[0].dsl.children.find(
  (candidate) => candidate.widgetName === 'Button1',
);
const action = new Script(widget.onClick.trim().slice(2, -2));

const cases = [
  ['T1', '12:00', '30', 'available'],
  ['T2', '10:30', '30', 'overlap'],
  ['T3', '11:00', '30', 'available'],
  ['T4', '09:00', '30', 'past_start'],
  ['T5', '12:00', '0', 'invalid_duration'],
  ['T6', '12:00', '121', 'invalid_duration'],
  ['T7', '23:30', '30', 'available'],
  ['T8', '23:30', '31', 'after_midnight'],
];
const originalRooms = structuredClone(ROOMS);
const appState = new Map();
const context = createContext({
  Input1: { text: '' },
  Input2: { text: '' },
  Switch1: { isSwitchedOn: false },
  storeValue: (key, value) => appState.set(key, value),
});

function checkReact(start, duration) {
  const parsed = parseTimeInput({ nowTime: '09:00', startTime: start, durationMinutes: duration });
  if (!parsed.ok) return 'invalid_duration';
  const decision = checkAvailability(ROOMS, { roomId: 'A101', ...parsed.times });
  return decision.reasonCode === 'invalid_input' && parsed.times.end > 1440
    ? 'after_midnight'
    : decision.reasonCode;
}
function checkExportedAction(start, duration) {
  context.Input1.text = start;
  context.Input2.text = duration;
  action.runInContext(context, { timeout: 1000 });
  const decision = appState.get('roomCheck');
  if (decision.reasonCode === 'duration_limit') return 'invalid_duration';
  if (decision.reasonCode === 'invalid_input' && decision.message.includes('end by 24:00')) {
    return 'after_midnight';
  }
  return decision.reasonCode;
}

for (const [id, start, duration, expected] of [...cases, cases[1], cases[2]]) {
  assert.equal(checkReact(start, duration), expected, 'React ' + id);
  assert.equal(checkExportedAction(start, duration), expected, 'Appsmith action ' + id);
}
assert.deepEqual(ROOMS, originalRooms);
console.log('8 shared cases and 2 repeat checks passed in each implementation logic.');
console.log('The Appsmith action replay uses local widget stand-ins. Browser checks are recorded in the report.');
