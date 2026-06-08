
import axios from "axios";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000"
});

export async function login(payload) {

    return api.post(
        "/auth/login",
        payload
    );

}

export async function getCycles(
    storeName,
    token
) {

    return api.get(
        `/procurement/session/cycles/${storeName}`,
        {
            headers:{
                Authorization:
                    `Bearer ${token}`
            }
        }
    );

}

export async function getRefreshes(
    cycleId,
    token
) {

    return api.get(
        `/procurement/session/refreshes/${cycleId}`,
        {
            headers:{
                Authorization:
                    `Bearer ${token}`
            }
        }
    );

}

export async function openWorkspace(
    payload,
    token
) {

    return api.post(
        "/procurement/session/workspace/open",
        payload,
        {
            headers:{
                Authorization:
                    `Bearer ${token}`
            }
        }
    );

}
