import axios from "axios";

const BASE_URL =
  "http://127.0.0.1:8000";

export async function getSupplierProducts(
  refreshId,
  supplierCode,
  storeName
){

  const token =
    localStorage.getItem(
      "px_token"
    );

  return axios.get(

    `${BASE_URL}/procurement/products/by-supplier`,

    {
      params:{
        refresh_id:refreshId,
        supplier_code:supplierCode,
        store_name:storeName
      },

      headers:{
        Authorization:
          `Bearer ${token}`
      }
    }
  );
}
