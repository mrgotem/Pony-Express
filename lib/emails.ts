import { formatCents, windowLabel } from "./utils";

export function orderReceiptHtml(args: {
  orderId: string;
  ranchName: string | null;
  storeName: string;
  deliveryAddress: string;
  windowStart: string;
  windowEnd: string;
  items: Array<{ name: string; qty: number; sizeLbs: number; lineTotalCents: number }>;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  trackingUrl: string;
}) {
  const itemsRows = args.items
    .map(
      (it) => `
    <tr>
      <td style="padding:8px 0;">${escapeHtml(it.name)} <span style="color:#777">(${it.sizeLbs} lb)</span> × ${it.qty}</td>
      <td style="padding:8px 0; text-align:right;">${formatCents(it.lineTotalCents)}</td>
    </tr>`,
    )
    .join("");

  return `<!doctype html>
<html><body style="font-family: -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif; background:#faf6ef; padding:24px; color:#221912">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; margin:0 auto; background:#fff; border-radius:12px; overflow:hidden; border:1px solid #eadfca">
    <tr><td style="padding:24px 28px; background:#9a4c14; color:#fff;">
      <h1 style="margin:0; font-family: Georgia, serif; font-size:24px;">Pony Express</h1>
      <p style="margin:4px 0 0 0; font-size:13px; opacity:0.85;">Cattle feed, delivered.</p>
    </td></tr>
    <tr><td style="padding:24px 28px;">
      <p style="margin:0 0 6px 0;">Howdy${args.ranchName ? ", " + escapeHtml(args.ranchName) : ""},</p>
      <p style="margin:0 0 16px 0;">We got your order. We're lining up a truck out of <strong>${escapeHtml(args.storeName)}</strong>.</p>

      <p style="margin:18px 0 4px 0; font-weight:600;">Delivering to</p>
      <p style="margin:0; color:#555;">${escapeHtml(args.deliveryAddress)}</p>
      <p style="margin:8px 0 0 0; color:#555;">${windowLabel(args.windowStart, args.windowEnd)}</p>

      <table width="100%" style="margin-top:20px; border-top:1px solid #eee;">
        ${itemsRows}
        <tr><td colspan="2" style="border-top:1px solid #eee; padding-top:10px;"></td></tr>
        <tr><td style="padding:4px 0; color:#555;">Subtotal</td><td style="text-align:right; padding:4px 0;">${formatCents(args.subtotalCents)}</td></tr>
        <tr><td style="padding:4px 0; color:#555;">Delivery</td><td style="text-align:right; padding:4px 0;">${formatCents(args.deliveryFeeCents)}</td></tr>
        <tr><td style="padding:8px 0; font-weight:700;">Total</td><td style="text-align:right; padding:8px 0; font-weight:700;">${formatCents(args.totalCents)}</td></tr>
      </table>

      <p style="margin-top:24px;"><a href="${args.trackingUrl}" style="background:#9a4c14;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;display:inline-block;">Track your delivery →</a></p>

      <p style="margin-top:24px; color:#888; font-size:12px;">Questions? Text us back at this number. We're real people.</p>
    </td></tr>
  </table>
</body></html>`;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
