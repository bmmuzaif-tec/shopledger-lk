const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  { id: 1001, coupon: '', items: [
    { name: 'Rice', price: 200, qty: 2, hsn: '1006' },
    { name: 'Ghee', price: 200, qty: 1, hsn: '0405' }
  ], current: [600, 0, 44, 22, 22, 644], checkout: [600, 0, 44, 22, 22, 644] },
  { id: 1002, coupon: 'SAVE10', items: [
    { name: 'Rice', price: 300, qty: 2, hsn: '1006' },
    { name: 'Ghee', price: 400, qty: 1, hsn: '0405' }
  ], current: [1000, 100, 70.2, 35.1, 35.1, 970.2], checkout: [1000, 100, 70.2, 35.1, 35.1, 970.2] },
  { id: 1004, coupon: 'SAVE10', items: [
    { name: 'Ghee', price: 1120, qty: 2, hsn: '0405' }
  ], current: [2240, 150, 250.8, 125.4, 125.4, 2340.8], checkout: [2240, 150, 250.8, 125.4, 125.4, 2340.8] },
  { id: 1008, coupon: '', items: [
    { name: 'Tea', price: 500, qty: 2, hsn: '0902', gstRate: 18 }
  ], current: [1000, 0, 180, 90, 90, 1180], checkout: [1000, 0, 180, 90, 90, 1180] }
];

function figures(result) {
  return [result.subtotal, result.discount, result.tax, result.cgst, result.sgst, result.total];
}

for (const c of cases) {
  test('CURRENT BEHAVIOUR: invoice figures for order #' + c.id, () => {
    const printed = invoice.computeInvoiceFigures(c);
    const billed = pricing.computeTotals(c.items, c.coupon);
    assert.deepEqual(figures(printed), c.current);
    assert.deepEqual(figures(billed), c.checkout);
    assert.equal(printed.rows.length, c.items.length);
  });
}


test('Invoice matches checkout GST and capped discount for order #1004', () => {
  const c = cases.find(c => c.id === 1004);
  const printed = invoice.computeInvoiceFigures(c);
  const billed = pricing.computeTotals(c.items, c.coupon);
  assert.deepEqual(figures(printed), figures(billed));
  assert.deepEqual(printed.rows.map(r => [r.gstPercent, r.lineTax]),
    billed.lines.map(r => [r.gstPercent, r.tax]));
});

