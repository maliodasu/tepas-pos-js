export async function generateQrisPayload(invoiceNo, amount) {
  return `00020101021226580016ID.CO.QRIS.WWW0215${invoiceNo}5405${amount}5802ID5911COFFEESHOP6304ABCD`;
}
