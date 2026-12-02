export function printOrderTickets(transaction) {
  console.log('\n========================================');
  console.log('        STRUK PELANGGAN (KASIR)         ');
  console.log('========================================');
  console.log(`No Invoice : ${transaction.invoiceNo}`);
  console.log(`Pelanggan  : ${transaction.customerName} (${transaction.orderType}${transaction.tableNo ? ' - Meja ' + transaction.tableNo : ''})`);
  console.log('----------------------------------------');
  for (const item of transaction.details) {
    console.log(`${item.qty}x ${item.productName} \t Rp ${item.subtotal.toLocaleString('id-ID')}`);
    if (item.modifiersText) {
      console.log(`   + ${item.modifiersText}`);
    }
  }
  console.log('----------------------------------------');
  console.log(`TOTAL      : Rp ${transaction.totalAmount.toLocaleString('id-ID')}`);
  console.log(`BAYAR      : ${transaction.paymentMethod} [${transaction.paymentStatus}]`);
  console.log('========================================');

  console.log('\n****************************************');
  console.log('        TIKET BARISTA (DAPUR)           ');
  console.log('****************************************');
  console.log(`ORDER #${transaction.id} | ${transaction.customerName} (${transaction.orderType})`);
  for (const item of transaction.details) {
    console.log(`[ ${item.qty}x ] ${item.productName.toUpperCase()}`);
    if (item.modifiersText) {
      console.log(`   >> ${item.modifiersText}`);
    }
  }
  console.log('****************************************\n');
}
