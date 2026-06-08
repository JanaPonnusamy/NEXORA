
import axios from "axios";

import {
getToken,
clearSession
}
from "../auth/session";

const apiClient = axios.create({

baseURL : "http://127.0.0.1:8000",

timeout : 60000,

headers : {
"Content-Type" : "application/json"
}

});

apiClient.interceptors.request.use(

(config)=>{

const token = getToken();

if(token){

config.headers.Authorization =
`Bearer ${token}`;

}

return config;

}

);

apiClient.interceptors.response.use(

(response)=>{

return response;

},

(error)=>{

if(
error?.response?.status === 401
||
error?.response?.status === 403
){

clearSession();

window.location.href =
"/src/apps/auth-ui/index.html";

}

return Promise.reject(error);

}

);

export default apiClient;
