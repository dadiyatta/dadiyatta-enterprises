/**
 * Build a safe items array for quote/order API.
 * - Custom item ids are not Mongo ObjectIds
 * - Base64 data-URL images are stripped (too large for JSON body)
 * - Cloudinary/http URLs are kept
 */
export function sanitizeListItems(items) {
  return (items || []).map((item) => {
    const image =
      item.image &&
      typeof item.image === 'string' &&
      (item.image.startsWith('http://') || item.image.startsWith('https://'))
        ? item.image
        : null

    const id = item.id || item._id || null
    const isCustom = Boolean(item.isCustom)

    return {
      id: isCustom ? null : id,
      name: item.name,
      price: Number(item.price) || 0,
      quantity: Number(item.quantity) || 1,
      unit: item.unit || '',
      image,
      isCustom,
    }
  })
}
