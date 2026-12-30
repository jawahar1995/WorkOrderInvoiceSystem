export const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export function totals(subtotal) {
  const gst = round(subtotal * 0.09);
  return { subtotal, gst, grandTotal: round(subtotal + gst) };
}
export const fail = (status, message) => Object.assign(new Error(message), { status });
