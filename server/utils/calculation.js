export function calculateQuotationTotals(items) {
  const sanitizedItems = Array.isArray(items) ? items : []

  const subtotal = sanitizedItems.reduce((sum, item) => {
    const qty = Number(item.quantity || 0)
    const unitPrice = Number(item.unitPrice || 0)
    return sum + qty * unitPrice
  }, 0)

  const taxAmount = sanitizedItems.reduce((sum, item) => {
    const qty = Number(item.quantity || 0)
    const unitPrice = Number(item.unitPrice || 0)
    const taxPercent = Number(item.taxPercent || 0)
    return sum + qty * unitPrice * (taxPercent / 100)
  }, 0)

  const discountAmount = sanitizedItems.reduce((sum, item) => {
    const qty = Number(item.quantity || 0)
    const unitPrice = Number(item.unitPrice || 0)
    const discountPercent = Number(item.discountPercent || 0)
    return sum + qty * unitPrice * (discountPercent / 100)
  }, 0)

  const finalTotal = subtotal + taxAmount - discountAmount

  return {
    subtotal: Number(subtotal.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    finalTotal: Number(finalTotal.toFixed(2)),
  }
}
