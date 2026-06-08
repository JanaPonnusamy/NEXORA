
export function saveSession(data){

localStorage.setItem(
"nexora_token",
data.token
);

localStorage.setItem(
"nexora_user",
JSON.stringify(data.user)
);

localStorage.setItem(
"nexora_stores",
JSON.stringify(data.stores || [])
);

}

export function clearSession(){

localStorage.removeItem("nexora_token");

localStorage.removeItem("nexora_user");

localStorage.removeItem("nexora_stores");

}

export function getToken(){

return localStorage.getItem(
"nexora_token"
);

}

export function getUser(){

const raw =
localStorage.getItem(
"nexora_user"
);

if(!raw){
return null;
}

return JSON.parse(raw);

}

export function getStores(){

const raw =
localStorage.getItem(
"nexora_stores"
);

if(!raw){
return [];
}

return JSON.parse(raw);

}

export function isAuthenticated(){

return !!getToken();

}
