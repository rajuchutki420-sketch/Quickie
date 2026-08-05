export const DELIVERY_FEE  = 2;
export const MA_TAX_RATE   = 0.0625; // Massachusetts state sales tax

export function getCartTotals(items = []) {
  const subtotal = items.reduce((s, i) => s + Number(i.price) * i.qty, 0);
  const delivery = items.length > 0 ? DELIVERY_FEE : 0;
  const tax      = subtotal * MA_TAX_RATE;
  const total    = subtotal + delivery + tax;
  return { subtotal, delivery, tax, total };
}
