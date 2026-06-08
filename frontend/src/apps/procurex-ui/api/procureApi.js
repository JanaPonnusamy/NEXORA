export async function saveProcureRow(payload) {

  console.log(
    "[API] SAVE PROCURE ROW",
    payload
  );

  // =========================================
  // MOCK API DELAY
  // =========================================

  await new Promise((resolve) =>
    setTimeout(resolve,600)
  );

  // =========================================
  // MOCK FAILURE
  // =========================================

  if(payload.product === "AUGMENTIN 625"){

    return {
      success:false,
      message:"SAVE FAILED"
    };
  }

  // =========================================
  // SUCCESS
  // =========================================

  return {
    success:true
  };
}
