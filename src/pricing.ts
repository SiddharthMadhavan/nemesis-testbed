export function price(subtotal: number, coupon: boolean) {
  if (!coupon || subtotal < 1000) return subtotal;
  return subtotal - Math.round(subtotal / 10);
}
