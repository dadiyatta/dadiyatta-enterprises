const PUBLIC_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || ''

let scriptPromise = null

export function loadPaystackScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  if (window.PaystackPop) return Promise.resolve(window.PaystackPop)
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-paystack]')
    if (existing) {
      existing.addEventListener('load', () => resolve(window.PaystackPop))
      existing.addEventListener('error', () =>
        reject(new Error('Failed to load Paystack'))
      )
      return
    }
    const script = document.createElement('script')
    script.src = 'https://js.paystack.co/v1/inline.js'
    script.async = true
    script.dataset.paystack = 'true'
    script.onload = () => resolve(window.PaystackPop)
    script.onerror = () => reject(new Error('Failed to load Paystack script'))
    document.body.appendChild(script)
  })
  return scriptPromise
}

export function isMobileViewport() {
  if (typeof window === 'undefined') return true
  return (
    window.innerWidth < 768 ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')
  )
}

export function redirectToPaystack(authorizationUrl) {
  if (!authorizationUrl) {
    throw new Error('No Paystack authorization URL available')
  }
  window.location.assign(authorizationUrl)
  return { redirected: true }
}

/**
 * Open Paystack checkout.
 * Prefer full-page redirect whenever authorizationUrl is available
 * (reliable on mobile + avoids inline iframe issues).
 * Inline popup only as fallback when there is no authorization URL.
 */
export async function openPaystackCheckout({
  email,
  amount,
  reference,
  accessCode,
  publicKey,
  authorizationUrl,
  metadata = {},
  onSuccess,
  onClose,
  forcePopup = false,
}) {
  const naira = Number(amount)
  if (!naira || naira < 1) {
    throw new Error('Payment amount must be at least ₦1')
  }

  if (!forcePopup && authorizationUrl) {
    redirectToPaystack(authorizationUrl)
    return { redirected: true }
  }

  const key = publicKey || PUBLIC_KEY
  await loadPaystackScript()

  return new Promise((resolve, reject) => {
    if (!window.PaystackPop) {
      if (authorizationUrl) {
        redirectToPaystack(authorizationUrl)
        resolve({ redirected: true })
        return
      }
      reject(new Error('Paystack not available'))
      return
    }

    const handlerConfig = {
      key: key || undefined,
      email: email || 'customer.guest@dadiyatta.com',
      amount: Math.round(naira * 100),
      currency: 'NGN',
      ref: reference,
      metadata,
      callback: (response) => {
        if (typeof onSuccess === 'function') onSuccess(response)
        resolve(response)
      },
      onClose: () => {
        if (typeof onClose === 'function') onClose()
        resolve({ closed: true })
      },
    }

    if (accessCode) {
      handlerConfig.access_code = accessCode
    }

    if (!handlerConfig.key && !handlerConfig.access_code) {
      if (authorizationUrl) {
        redirectToPaystack(authorizationUrl)
        resolve({ redirected: true })
        return
      }
      reject(new Error('Paystack public key or access code is required'))
      return
    }

    try {
      const handler = window.PaystackPop.setup(handlerConfig)
      handler.openIframe()
    } catch (err) {
      if (authorizationUrl) {
        redirectToPaystack(authorizationUrl)
        resolve({ redirected: true })
        return
      }
      reject(err)
    }
  })
}

export function getPaystackPublicKey() {
  return PUBLIC_KEY
}
