
import apiClient from "./apiClient";

export async function login(payload){
  const response = await apiClient.post("/auth/login", payload);
  return response.data;
}

export async function getUserStores(userId){
  const response = await apiClient.get(`/auth/stores/${userId}`);
  return response.data;
}

export async function getUserPermissions(userId){
  const response = await apiClient.get(`/auth/permissions/${userId}`);
  return response.data;
}
