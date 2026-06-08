
import {
getStores
}
from "../auth/session";

let ACTIVE_STORE = null;

export function initializeStore(){

const stores = getStores();

if(
stores &&
stores.length > 0 &&
!ACTIVE_STORE
){

ACTIVE_STORE =
stores[0];

}

return ACTIVE_STORE;

}

export function setActiveStore(store){

ACTIVE_STORE = store;

}

export function getActiveStore(){

if(!ACTIVE_STORE){

initializeStore();

}

return ACTIVE_STORE;

}
