const test = require('node:test');
const assert = require('node:assert/strict');
const ledger = require('../lib/ledger');

function makeDb() {
  return {
    nextSettlementId: 501,
    customers: [{
      id: 4,
      name: 'Test customer',
      openingBalance: 0,
      totalBilled: 200,
      totalSettled: 20,
      balance: 180
    }],
    settlements: []
  };
}

test('string settlement amounts are stored and applied as numbers', () => {
  const db = makeDb();
  const result = ledger.recordSettlement(db, 4, '5', 'cash', 'test payment');

  assert.equal(result.ok, true);
  assert.equal(typeof result.customer.totalSettled, 'number');
  assert.equal(result.customer.totalSettled, 25);
  assert.equal(result.customer.balance, 175);
  assert.equal(typeof result.settlement.amount, 'number');
  assert.equal(result.settlement.amount, 5);
});

test('settlement rounds to two decimals consistently in totals and entry', () => {
  const db = makeDb();
  const result = ledger.recordSettlement(db, 4, '5.555', 'cash', 'test payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 25.56);
  assert.equal(result.customer.balance, 174.44);
  assert.equal(result.settlement.amount, 5.56);
});

test('settlement accepts numeric strings with surrounding whitespace', () => {
  const db = makeDb();
  const result = ledger.recordSettlement(db, 4, ' 5 ', 'cash', 'test payment');

  assert.equal(result.ok, true);
  assert.equal(result.settlement.amount, 5);
});

test('settlement accepts finite numeric amounts', () => {
  const db = makeDb();
  const result = ledger.recordSettlement(db, 4, 5.25, 'cash', 'test payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 25.25);
  assert.equal(result.customer.balance, 174.75);
  assert.equal(result.settlement.amount, 5.25);
});

for (const amount of [
  0, -1, 'not-a-number', NaN, Infinity, -Infinity,
  true, false, [5], [], {}, null, '', '   ', undefined, 0.001, 1e308
]) {
  test('rejects invalid settlement amount ' + String(amount), () => {
    const db = makeDb();
    const result = ledger.recordSettlement(db, 4, amount, 'cash', 'test payment');

    assert.equal(result.ok, false);
    assert.equal(db.customers[0].totalSettled, 20);
    assert.equal(db.customers[0].balance, 180);
    assert.equal(db.settlements.length, 0);
  });
}
