import axios from "axios";

const BASE_URL =
    "http://127.0.0.1:8000";

export async function getSupplierQueue(
    refreshId,
    storeName
){

    const token =
        localStorage.getItem(
            "px_token"
        );

    return axios.get(

        `${BASE_URL}/procurement/suppliers/queue`,

        {
            params: {
                refresh_id: refreshId,
                store_name: storeName
            },

            headers: {
                Authorization:
                    `Bearer ${token}`
            }
        }

    )

}
