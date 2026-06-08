
import apiClient from "../../../core/api/apiClient";

import {
saveSession,
clearSession,
getUser,
getStores,
isAuthenticated
}
from "../../../core/auth/session";

export async function login(payload){

const response = await apiClient.post(
"/auth/login",
payload
);

return response.data;

}

export {
saveSession,
clearSession,
getUser,
getStores,
isAuthenticated
};
