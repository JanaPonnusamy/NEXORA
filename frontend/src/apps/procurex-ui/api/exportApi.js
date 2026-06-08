export async function exportOrders(payload) {

  console.log(
    "[EXPORT API] EXPORT ORDERS",
    payload
  );

  // =========================================
  // MOCK DELAY
  // =========================================

  await new Promise((resolve) =>
    setTimeout(resolve,1200)
  );

  return {

    success:true,

    exportedSuppliers:
      payload.suppliers.length,

    exportedRows:
      payload.suppliers.reduce(
        (acc,item) => acc + item.count,
        0
      )
  };
}
