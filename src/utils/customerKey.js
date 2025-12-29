// Create a stable pseudo customer key for demo purpose
export function getOrCreateCustomerKey() {
  const KEY = 'demo_customer_key'
  let v = localStorage.getItem(KEY)
  if (!v) {
    // In production, use your own stable user identifier
    v = `guest_${crypto.getRandomValues(new Uint32Array(1))[0].toString(16)}${Date.now()}`
    localStorage.setItem(KEY, v)
  }
  return v
}

