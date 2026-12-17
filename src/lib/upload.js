import { API_URL } from './api.js'

function getToken() {
  try {
    const raw = localStorage.getItem('dadiyatta-auth')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.state?.token || null
  } catch {
    return null
  }
}

/**
 * Upload a File or Blob to the server → Cloudinary.
 * Returns { url, publicId, ... }
 */
export async function uploadImageFile(file, { folder = 'dadiyatta', guest = false } = {}) {
  if (!file) throw new Error('No file selected')
  if (!file.type?.startsWith('image/')) throw new Error('Only images are allowed')
  if (file.size > 8 * 1024 * 1024) throw new Error('Image must be under 8MB')

  const formData = new FormData()
  formData.append('image', file)
  formData.append('folder', folder)

  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const path = guest ? '/uploads/guest-image' : '/uploads/image'
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers,
    body: formData,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Upload failed (${res.status})`)
  }
  return data
}

/**
 * Upload a base64 data URL via authenticated API.
 */
export async function uploadDataUrl(dataUrl, { folder = 'dadiyatta' } = {}) {
  const token = getToken()
  if (!token) throw new Error('Login required to upload')

  const res = await fetch(`${API_URL}/uploads/image-base64`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ image: dataUrl, folder }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Upload failed (${res.status})`)
  }
  return data
}

/**
 * Read file as data URL (local preview only).
 */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}
