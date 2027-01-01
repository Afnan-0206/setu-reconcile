import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { findSplitMatches } from '../src/lib/matcher';
import type { NormalizedTransaction, NormalizedInvoice } from '../src/lib/types/domain';

const tx = (id: string, amount: number, name: string, date = '2026-12-01'): NormalizedTransaction => ({
  id, rawId: id, amount, isoDate: date, cleanPayerName: name,
  nameTokens: [name], normalizedNarration: '', isCredit: true,
});
const inv = (id: string, amount: number, name: string, date = '2026-12-01'): NormalizedInvoice => ({
  id, rawId: id, amount, isoDate: date, cleanCustomerName: name,
  nameTokens: [name], invoiceNumber: id, cleanInvoiceNumber: id,
  normalizedDescription: '', status: 'OPEN',
});
test('independent split groups are both found and input ordering has no effect', () => {
  const txs = [tx('a', 300, 'alpha'), tx('b', 170, 'beta'), tx('c', 180, 'beta')];
  const invs = [inv('x', 100, 'alpha'), inv('y', 200, 'alpha'), inv('z', 350, 'beta')];
  const actual = findSplitMatches(txs, invs);
  assert.equal(actual.oneToMany.length, 1);
  assert.equal(actual.manyToOne.length, 1);
  assert.equal(actual.matchedTxIds.size, 3);
  assert.equal(actual.matchedInvIds.size, 3);
  assert.deepEqual(actual, findSplitMatches([...txs].reverse(), [...invs].reverse()));
});
test('unrelated customers and distant dates are not amount-only matches', () => {
  assert.equal(findSplitMatches([tx('a', 300, 'alpha')], [inv('x', 100, 'beta'), inv('y', 200, 'gamma')]).oneToMany.length, 0);
  assert.equal(findSplitMatches([tx('a', 300, 'alpha')], [inv('x', 100, 'alpha'), inv('y', 200, 'alpha', '2026-01-01')]).oneToMany.length, 0);
});
test('ambiguous and competing groups remain unmatched', () => {
  const actual = findSplitMatches([tx('a', 300, 'alpha'), tx('b', 300, 'alpha')], [inv('x', 100, 'alpha'), inv('y', 200, 'alpha')]);
  assert.equal(actual.matchedTxIds.size, 0);
  assert.equal(actual.matchedInvIds.size, 0);
});
test('small and large pools follow same evidence requirement', () => {
  const noise = Array.from({ length: 50 }, (_, i) => inv('n'+i, 100, 'other'));
  const actual = findSplitMatches([tx('a', 300, 'alpha')], [...noise, inv('x', 100, 'alpha'), inv('y', 200, 'alpha')]);
  assert.equal(actual.oneToMany.length, 1);
  assert.deepEqual([...actual.matchedInvIds], ['x','y']);
});
test('reference evidence is bounded and invalid amounts/dates are rejected', () => {
  const payment = { ...tx('a', 300, 'unknown'), normalizedNarration: 'paid INV-10 / INV-20' };
  const actual = findSplitMatches([payment], [inv('INV-10', 100, 'other'), inv('INV-20', 200, 'other'), inv('INV-2', 200, 'other')]);
  assert.equal(actual.oneToMany.length, 1);
  assert.deepEqual([...actual.matchedInvIds], ['INV-10', 'INV-20']);
  assert.equal(findSplitMatches([tx('a', 300, 'alpha', '2026-02-30')], [inv('x', 100, 'alpha'), inv('y', 200, 'alpha')]).matchedTxIds.size, 0);
});
