const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const previousAdminKey = process.env.ADMIN_KEY;
process.env.ADMIN_KEY = 'unit-test-admin-key';
delete require.cache[require.resolve('../config')];
const config = require('../config');
const reportsRouter = require('../routes/reports');
const store = require('../lib/store');
if (previousAdminKey === undefined) delete process.env.ADMIN_KEY;
else process.env.ADMIN_KEY = previousAdminKey;

test('server loads dotenv before importing configuration', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  const dotenvIndex = source.indexOf("require('dotenv').config();");
  const configIndex = source.indexOf("require('./config')");

  assert.notEqual(dotenvIndex, -1);
  assert.notEqual(configIndex, -1);
  assert.ok(dotenvIndex < configIndex);
});

test('admin key is read from the environment without a source fallback', () => {
  assert.equal(config.adminKey, 'unit-test-admin-key');
  const source = fs.readFileSync(path.join(__dirname, '..', 'config.js'), 'utf8');
  assert.match(source, /adminKey:\s*process\.env\.ADMIN_KEY\s*\|\|\s*''/);
});

function getHandler(path) {
  const layer = reportsRouter.stack.find(item => item.route && item.route.path === path);
  assert.ok(layer, 'route should exist: ' + path);
  return layer.route.stack[0].handle;
}

function invoke(handler, headers, query) {
  const response = { status: 200, body: undefined };
  const req = {
    query: query || {},
    get: name => headers[name.toLowerCase()]
  };
  const res = {
    sendStatus(status) {
      response.status = status;
      return this;
    },
    json(body) {
      response.body = body;
      return this;
    }
  };

  handler(req, res);
  return response;
}

test('admin export rejects a missing key and the old query-string key', () => {
  const originalRead = store.read;
  let reads = 0;
  store.read = () => {
    reads++;
    return {};
  };

  try {
    const handler = getHandler('/admin/export');
    assert.equal(invoke(handler, {}, {}).status, 403);
    assert.equal(invoke(handler, {}, { key: config.adminKey }).status, 403);
    assert.equal(reads, 0);
  } finally {
    store.read = originalRead;
  }
});

test('admin export fails closed when ADMIN_KEY is not configured', () => {
  const originalKey = config.adminKey;
  config.adminKey = '';

  try {
    const response = invoke(getHandler('/admin/export'), { 'x-admin-key': 'unit-test-admin-key' }, {});
    assert.equal(response.status, 403);
    assert.equal(response.body, undefined);
  } finally {
    config.adminKey = originalKey;
  }
});

test('admin export accepts the x-admin-key header', () => {
  const originalRead = store.read;
  const fixture = { products: [], orders: [], customers: [] };
  let reads = 0;
  store.read = () => {
    reads++;
    return fixture;
  };

  try {
    const response = invoke(
      getHandler('/admin/export'),
      { 'x-admin-key': config.adminKey },
      {}
    );
    assert.equal(response.status, 200);
    assert.equal(response.body, fixture);
    assert.equal(reads, 1);
  } finally {
    store.read = originalRead;
  }
});

test('dashboard route returns summary fields for populated synthetic data', () => {
  const originalRead = store.read;
  const fixture = {
    products: [{ id: 1, name: 'Fixture product', stock: 5, reserved: 0, price: 10 }],
    orders: [{ id: 1, status: 'completed', total: 50, tax: 5, discount: 0, items: [] }],
    customers: [],
    auditLog: []
  };
  store.read = () => fixture;

  try {
    const response = invoke(getHandler('/reports/dashboard'), {}, {});
    assert.equal(response.status, 200);
    assert.equal(response.body.summary.inventory.totalSkus, 1);
    assert.equal(response.body.summary.totalOrders, 1);
    assert.equal(response.body.summary.grossRevenue, 50);
  } finally {
    store.read = originalRead;
  }
});
