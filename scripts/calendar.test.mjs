import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCalendar } from './calendar.mjs';
const cell = (date, id, count) => `<td data-date="${date}" id="${id}"></td><tool-tip for="${id}">${count} contributions on</tool-tip>`;
test('parses counts in chronological order, including zero and grouped thousands', () => {
  assert.deepEqual(parseCalendar(cell('2026-01-02','b','1,002')+cell('2026-01-01','a','No'),2), [['2026-01-01',0],['2026-01-02',1002]]);
});
test('rejects missing and duplicate calendar dates', () => {
  assert.throws(()=>parseCalendar(cell('2026-01-01','a','1')+cell('2026-01-03','b','2'),2), /missing dates/);
  assert.throws(()=>parseCalendar(cell('2026-01-01','a','1')+cell('2026-01-01','b','2'),2), /Duplicate/);
  assert.throws(()=>parseCalendar('',2), /incomplete/);
});
