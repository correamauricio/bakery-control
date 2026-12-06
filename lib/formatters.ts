/**
 * Keeps only numeric digits from a phone string.
 */
export function normalizePhoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Formats a Brazilian phone number for display.
 */
export function formatPhoneBR(phone: string): string {
  const digits = normalizePhoneDigits(phone);
  const localDigits =
    digits.startsWith("55") && (digits.length === 12 || digits.length === 13)
      ? digits.slice(2)
      : digits;

  if (localDigits.length === 11) {
    return `(${localDigits.slice(0, 2)}) ${localDigits.slice(2, 7)}-${localDigits.slice(7)}`;
  }

  if (localDigits.length === 10) {
    return `(${localDigits.slice(0, 2)}) ${localDigits.slice(2, 6)}-${localDigits.slice(6)}`;
  }

  return phone;
}

/**
 * Builds a WhatsApp deep link (`wa.me`) with country code 55 when missing.
 */
export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = normalizePhoneDigits(phone);
  const fullDigits =
    digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;

  const baseUrl = `https://wa.me/${fullDigits}`;
  if (!message) {
    return baseUrl;
  }

  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats a Date or ISO string in pt-BR locale.
 */
export function formatDateBR(date: Date | string, withTime = false): string {
  const parsed = date instanceof Date ? date : new Date(date);

  return new Intl.DateTimeFormat(
    "pt-BR",
    withTime
      ? { dateStyle: "short", timeStyle: "short" }
      : { dateStyle: "short" },
  ).format(parsed);
}

/**
 * Formats a decimal numeric quantity without trailing zeros (e.g. `2.500` -> `2,5`).
 */
export function formatQuantity(value: string | number): string {
  const numeric =
    typeof value === "number"
      ? value
      : Number(String(value).trim().replace(",", "."));

  if (!Number.isFinite(numeric)) {
    return String(value);
  }

  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 3,
  }).format(numeric);
}
