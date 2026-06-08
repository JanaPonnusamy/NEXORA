import apiClient from "../../../core/api/apiClient";


export async function getActiveCycle(storeName){

const response =
await apiClient.get(

`/procurement/cycle/active/${storeName}`

);

return response.data;

}


export async function createCycle(payload){

const response =
await apiClient.post(

"/procurement/cycle/create",
payload

);

return response.data;

}


export async function createRefresh(payload){

const response =
await apiClient.post(

"/procurement/refresh/create",
payload

);

return response.data;

}