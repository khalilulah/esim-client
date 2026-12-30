const STORAGE_KEY = "esim-checkout-key";

const newKey = () =>
  crypto.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;

// Returns the same key while the cart and delivery details stay the same, so
// retrying or refreshing reuses the same order. Changing anything gives a new
// key, and so a new order with the right details.
export const getCheckoutKey = (details: unknown): string => {
  const fingerprint = JSON.stringify(details);
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved?.fingerprint === fingerprint) return saved.key;
  } catch {
    // unreadable storage: fall through and make a new key
  }
  const key = newKey();
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ key, fingerprint }));
  } catch {
    // storage blocked: checkout still works, just without this protection
  }
  return key;
};

export const clearCheckoutKey = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to clear
  }
};
