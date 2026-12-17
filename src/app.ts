import Fastify from 'fastify';
import { z } from 'zod';
import { reserve } from './inventory.js';
import { price } from './pricing.js';
import { settle } from './orders.js';
const input = z.object({ stock: z.int().nonnegative(), qty: z.int().positive().max(100),
  cents: z.int().positive().max(100000), coupon: z.boolean(), refund: z.int().nonnegative(), cancel: z.boolean() });
export function buildApp() {
  const app = Fastify();
  app.post('/checkout', (request, reply) => {
    const parsed = input.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'invalid' });
    const { stock, qty, cents, coupon, refund, cancel } = parsed.data;
    const left = reserve(stock, qty);
    if (left === null) return reply.code(409).send({ error: 'stock' });
    if (cancel) return { stock, due: 0 };
    const due = settle(price(qty * cents, coupon), refund);
    if (due === null) return reply.code(422).send({ error: 'refund' });
    return { stock: left, due };
  });
  return app;
}
