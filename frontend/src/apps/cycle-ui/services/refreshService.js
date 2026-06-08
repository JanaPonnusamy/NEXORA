import apiClient from "../../../core/api/apiClient";


export async function getRefreshes(cycleId){

const response =
await apiClient.get(

`/procurement/refresh/list/${cycleId}`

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