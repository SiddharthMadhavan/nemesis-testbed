export function settle(cost: number, refund: number) {
  return refund > cost ? null : cost - refund;
}
