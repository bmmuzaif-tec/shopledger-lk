const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');

function makeDb(status) {
  return {
    products: [{ id: 7, name: 'Test product', stock: 6, reserved: 0 }],
    orders: [{
      id: 22,
      status: status || 'completed',
      items: [{ id: 7, sku: 'TEST-7', name: 'Test product', price: 10, qty: 2 }]
    }]
  };
}

test('inventory release safely ignores missing or invalid item arrays', () => {
  const inventory = require('../lib/inventory');
  const product = { id: 7, stock: 6, reserved: 0 };

  for (const items of [undefined, null, {}, 'invalid']) {
    assert.doesNotThrow(() => inventory.release([product], items));
    assert.equal(product.stock, 6);
  }
});

test('inventory release ignores malformed items and quantities', () => {
  const inventory = require('../lib/inventory');
  const product = { id: 7, stock: 6, reserved: 0 };
  const items = [
    null,
    {},
    { id: 7 },
    { id: 7, qty: 0 },
    { id: 7, qty: -1 },
    { id: 7, qty: 'invalid' },
    { id: 7, qty: NaN },
    { id: 7, qty: Infinity },
    { id: 7, qty: true },
    { id: [7], qty: 2 },
    { id: {}, qty: 2 },
    { id: '', qty: 2 },
    { id: 999, qty: 2 }
  ];

  assert.doesNotThrow(() => inventory.release([product], items));
  assert.equal(product.stock, 6);
  assert.equal(product.reserved, 0);
});

test('inventory release accepts valid positive finite quantities', () => {
  const inventory = require('../lib/inventory');
  const product = { id: 7, stock: 6, reserved: 0 };

  inventory.release([product], [{ id: 7, qty: 2 }, { id: 7, qty: '1' }]);

  assert.equal(product.stock, 9);
});

test('cancelling an order restores stock for its product id', () => {
  const db = makeDb();

  const result = orders.cancel(db, 22, 'test cancellation');

  assert.equal(result.ok, true);
  assert.equal(db.products[0].stock, 8);
});

test('cancelling an order twice restores stock only once', () => {
  const db = makeDb();

  const first = orders.cancel(db, 22, 'test cancellation');
  assert.equal(first.ok, true);
  assert.equal(db.products[0].stock, 8);

  const second = orders.cancel(db, 22, 'duplicate cancellation');
  assert.equal(second.ok, false);
  assert.match(second.error, /already cancelled/);
  assert.equal(db.products[0].stock, 8);
});
