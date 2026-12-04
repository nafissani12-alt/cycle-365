/**
 * WhatsApp helpers for the Cycle 365 pre-order "knock" flow.
 * Bangladesh numbers are normalized to international format (880...).
 */

/** Strip everything except digits and normalize a BD number to start with 880. */
export function normalizeWhatsApp(phone: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("01") && digits.length === 11) return "880" + digits.slice(1);
  if (digits.startsWith("1")) return "880" + digits;
  if (digits.startsWith("0")) return "880" + digits.slice(1);
  return digits;
}

/** Build a https://wa.me link with an optional pre-filled message. */
export function waLink(phone: string, message?: string): string {
  const base = `https://wa.me/${normalizeWhatsApp(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
