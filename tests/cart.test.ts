import { test, expect } from 'vitest';
import { buildApp } from '../src/app.js';
test('partial payment refund and cancellation', async () => {
  const app = buildApp();
  try {
    const payload = { stock: 5, qty: 2, cents: 600, coupon: true, refund: 80, cancel: false };
    const checkout = (cancel: boolean) => app.inject({ method: 'POST', url: '/checkout', payload: { ...payload, cancel } });
    expect((await checkout(false)).json()).toEqual({ stock: 3, due: 1000 });
    expect((await checkout(true)).json()).toEqual({ stock: 5, due: 0 });
  } finally { await app.close(); }
});