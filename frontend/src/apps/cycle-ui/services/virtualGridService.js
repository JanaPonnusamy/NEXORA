
import apiClient from "./apiClient";

export async function getVirtualItems(refreshId){
  const response = await apiClient.get(`/virtual-items/${refreshId}`);
  return response.data;
}
