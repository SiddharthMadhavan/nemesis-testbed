export function reserve(available: number, quantity: number) {
  return quantity <= available ? available - quantity : null;
}
