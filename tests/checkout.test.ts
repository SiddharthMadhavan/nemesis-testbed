import { expect, test } from 'vitest';
import { buildApp } from '../src/app.js';

const order = { stock: 3, qty: 1, cents: 1000, coupon: true, refund: 0, cancel: false };

async function checkout(changes: Partial<typeof order>) {
  const app = buildApp();
  try {
    const response = await app.inject({ method: 'POST', url: '/checkout', payload: { ...order, ...changes } });
    return { status: response.statusCode, body: response.json() };
  } finally {
    await app.close();
  }
}

test('reserves the last units and applies the coupon to the whole basket at the threshold', async () => {
  expect(await checkout({ stock: 2, qty: 2, cents: 500 })).toEqual({ status: 200, body: { stock: 0, due: 900 } });
});

test('rejects orders larger than available stock', async () => {
  expect(await checkout({ qty: 4 })).toEqual({ status: 409, body: { error: 'stock' } });
});

test.each([
  { cents: 999, coupon: true, due: 999 },
  { cents: 1000, coupon: false, due: 1000 },
  { cents: 1004, coupon: true, due: 904 },
  { cents: 1005, coupon: true, due: 904 },
])('charges $due cents for a $cents cent order with coupon=$coupon', async ({ cents, coupon, due }) => {
  expect(await checkout({ cents, coupon })).toEqual({ status: 200, body: { stock: 2, due } });
});

test('allows a full refund but not one cent more than the discounted price', async () => {
  expect(await checkout({ refund: 900 })).toEqual({ status: 200, body: { stock: 2, due: 0 } });
  expect(await checkout({ refund: 901 })).toEqual({ status: 422, body: { error: 'refund' } });
});

test.each([{ qty: 0 }, { qty: 101 }, { cents: 1.5 }, { refund: -1 }, { stock: -1 }])(
  'rejects invalid checkout input %j before reservation', async changes => {
    expect(await checkout(changes)).toEqual({ status: 400, body: { error: 'invalid' } });
  },
);
