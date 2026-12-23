// Small helpers used across the app.

// Creates a unique ID for a record.
// crypto.randomUUID() only exists in secure contexts (https or localhost),
// so there is a simple fallback for other cases.
export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// Today's date in the user's own time zone, as "YYYY-MM-DD".
export function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Turns the stored format "2026-12-01" into the displayed format "01-12-2026".
// Dates are always STORED as YYYY-MM-DD (it sorts and compares correctly as
// text); this function only changes how they are SHOWN. It just rearranges
// the parts, so time zones can never shift the date.
export function formatDate(dateString) {
  const [year, month, day] = dateString.split('-');
  return `${day}-${month}-${year}`;
}

// "Dishwasher (Bosch SMS46)" helps tell similar appliances apart.
export function applianceLabel(appliance) {
  const details = [appliance.brand, appliance.model].filter(Boolean).join(' ');
  return details ? `${appliance.name} (${details})` : appliance.name;
}

// ---------- Money ----------
// Money is stored as whole cents (an integer), never as a decimal number,
// because decimals like 0.1 + 0.2 are not exact in a computer.

// Formats cents for display in the visitor's own language,
// for example 1250 -> "€12.50" (English) or "12,50 €" (Estonian).
// To force one format, replace "undefined" with a locale such as "et-EE".
const moneyFormatter = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'EUR',
});

export function formatMoney(cents) {
  return moneyFormatter.format(cents / 100); // divide only for display
}

// Turns cents into text for an input box, for example 1250 -> "12.50".
// Uses whole-number math only, so there are no rounding surprises.
export function centsToInputText(cents) {
  const euros = Math.floor(cents / 100);
  const rest = String(cents % 100).padStart(2, '0');
  return `${euros}.${rest}`;
}

// ---------- Confirmation ----------

// True when what the user typed matches the phrase they were asked to type.
// Capital letters and extra spaces are ignored. The page shows a double space
// as a single one, so the user could not know to type it twice.
export function matchesConfirmation(typed, expected) {
  const simplify = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase();
  return simplify(typed) === simplify(expected);
}

// ---------- Elements ----------

// Creates an element, optionally with a CSS class and text.
// Text is set with textContent, so anything the user typed is shown as plain
// text and never interpreted as HTML. Use this for all user-provided text.
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}