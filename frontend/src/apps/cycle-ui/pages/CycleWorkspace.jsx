import React,{
useEffect,
useState
}
from "react";

import "../styles/workspace.css";

import {
getUser,
getStores,
clearSession
}
from "../../../core/auth/session";

import {
initializeStore,
setActiveStore
}
from "../../../core/store/storeContext";

import {
getActiveCycle,
createCycle
}
from "../services/cycleService";

import {
getRefreshes,
createRefresh
}
from "../services/refreshService";

export default function CycleWorkspace(){

const [user, setUser] =
useState(null);

const [stores, setStores] =
useState([]);

const [selectedStore, setSelectedStore] =
useState("");

const [activeCycle, setActiveCycle] =
useState(null);

const [refreshes, setRefreshes] =
useState([]);

const [rollingDays, setRollingDays] =
useState(90);

const [minDays, setMinDays] =
useState(13);

const [maxDays, setMaxDays] =
useState(17);

const [cycleRemarks, setCycleRemarks] =
useState("");

const [refreshRemarks, setRefreshRemarks] =
useState("");

const [loading, setLoading] =
useState(false);

useEffect(()=>{

const sessionUser =
getUser();

if(!sessionUser){

window.location.href =
"/src/apps/auth-ui/index.html";

return;

}

setUser(sessionUser);

const sessionStores =
getStores();

setStores(sessionStores);

const defaultStore =
initializeStore();

if(defaultStore){

setSelectedStore(
defaultStore.StoreName
);

loadCycle(
defaultStore.StoreName
);

}

}, []);

async function loadCycle(storeName){

try{

console.log(
"LOAD ACTIVE CYCLE",
storeName
);

const response =
await getActiveCycle(
storeName
);

console.log(
"ACTIVE CYCLE RESPONSE",
response
);

if(!response.success){

setActiveCycle(null);

setRefreshes([]);

return;

}

const cycleData =
response.data;

setActiveCycle(cycleData);

if(cycleData?.id){

await loadRefreshes(
cycleData.id
);

}
else{

setRefreshes([]);

}

}
catch(error){

console.error(error);

setActiveCycle(null);

setRefreshes([]);

}

}

async function loadRefreshes(cycleId){

try{

console.log(
"LOAD REFRESHES",
cycleId
);

const response =
await getRefreshes(
cycleId
);

console.log(
"REFRESH RESPONSE",
response
);

if(!response.success){

setRefreshes([]);

return;

}

setRefreshes(
response.data || []
);

}
catch(error){

console.error(error);

setRefreshes([]);

}

}

async function handleCreateCycle(){

try{

setLoading(true);

const payload = {

store_name : selectedStore,

rolling_days : Number(
rollingDays
),

remarks : cycleRemarks || ""

};

console.log(
"CREATE CYCLE PAYLOAD",
payload
);

const response =
await createCycle(
payload
);

console.log(
"CREATE CYCLE RESPONSE",
response
);

if(!response.success){

alert(
response.message ||
"Cycle create failed"
);

return;

}

await loadCycle(
selectedStore
);

setCycleRemarks("");

}
catch(error){

console.error(error);

console.log(
"BACKEND ERROR",
error?.response?.data
);

alert(

error?.response?.data?.message ||

"Cycle create failed"

);

}
finally{

setLoading(false);

}

}

async function handleCreateRefresh(){

if(!activeCycle?.id){

alert("No active cycle");

return;

}

try{

setLoading(true);

const payload = {

cycle_id : activeCycle.id,

min_days : Number(minDays),

max_days : Number(maxDays),

remarks : refreshRemarks || ""

};

console.log(
"CREATE REFRESH PAYLOAD",
payload
);

const response =
await createRefresh(
payload
);

console.log(
"CREATE REFRESH RESPONSE",
response
);

if(!response.success){

alert(
response.message ||
"Refresh create failed"
);

return;

}

await loadRefreshes(
activeCycle.id
);

await loadCycle(
selectedStore
);

setRefreshRemarks("");

}
catch(error){

console.error(error);

console.log(
"BACKEND ERROR",
error?.response?.data
);

alert(

error?.response?.data?.message ||

"Refresh create failed"

);

}
finally{

setLoading(false);

}

}

function handleStoreChange(value){

setSelectedStore(value);

const storeObject =
stores.find(
x => x.StoreName === value
);

if(storeObject){

setActiveStore(
storeObject
);

}

loadCycle(value);

}

function handleLogout(){

clearSession();

window.location.href =
"/src/apps/auth-ui/index.html";

}

if(!user){
return null;
}

return(

<div className="workspace-shell">

<header className="workspace-header">

<div className="workspace-title">
Cycle Generator
</div>

<div className="workspace-user">

<select
className="top-store-select"
value={selectedStore}
onChange={(e)=>
handleStoreChange(
e.target.value
)
}
>

{
stores.map((store)=>(

<option
key={store.StoreCode}
value={store.StoreName}
>

{store.StoreName}

</option>

))
}

</select>

<div className="user-chip">
{user.username}
</div>

<div className="user-chip role">
{user.role}
</div>

<button
className="logout-btn"
onClick={handleLogout}
>

Logout

</button>

</div>

</header>

<section className="workspace-top">

<div className="panel">

<div className="panel-header">
Cycle Creation
</div>

<div className="panel-body">

<div className="form-grid">

<div className="form-group">

<label>
Rolling Days
</label>

<input
className="field"
type="number"
value={rollingDays}
onChange={(e)=>
setRollingDays(
e.target.value
)
}
/>

</div>

<div className="form-group grow">

<label>
Remarks
</label>

<input
className="field"
type="text"
value={cycleRemarks}
onChange={(e)=>
setCycleRemarks(
e.target.value
)
}
/>

</div>

<button
className="primary-btn"
onClick={handleCreateCycle}
disabled={
loading
||
!selectedStore
}
>

{
loading
? "Creating..."
: "Create Cycle"
}

</button>

</div>

<div className="cycle-stats">

<div className="stat-box">

<span>
Cycle
</span>

<strong>
#{activeCycle?.cycle_no || "-"}
</strong>

</div>

<div className="stat-box">

<span>
Status
</span>

<strong>
{activeCycle?.cycle_status || "-"}

</strong>

</div>

<div className="stat-box">

<span>
Refresh
</span>

<strong>
{activeCycle?.live_refresh_count || 0}
</strong>

</div>

</div>

</div>

</div>

<div className="panel">

<div className="panel-header">
Refresh Creation
</div>

<div className="panel-body">

<div className="form-grid refresh-grid">

<div className="form-group">

<label>
Min Days
</label>

<input
className="field"
type="number"
value={minDays}
onChange={(e)=>
setMinDays(
e.target.value
)
}
/>

</div>

<div className="form-group">

<label>
Max Days
</label>

<input
className="field"
type="number"
value={maxDays}
onChange={(e)=>
setMaxDays(
e.target.value
)
}
/>

</div>

<div className="form-group grow">

<label>
Remarks
</label>

<input
className="field"
type="text"
value={refreshRemarks}
onChange={(e)=>
setRefreshRemarks(
e.target.value
)
}
/>

</div>

<button
className="success-btn"
onClick={handleCreateRefresh}
disabled={
loading
||
!activeCycle
}
>

{
loading
? "Processing..."
: "Generate Refresh"
}

</button>

</div>

<div className="refresh-table">

<div className="refresh-head">

<div>No</div>
<div>Status</div>
<div>Min</div>
<div>Max</div>
<div>Products</div>

</div>

{
refreshes.map((row)=>(

<div
className="refresh-row"
key={row.id}
>

<div>
#{row.refresh_no}
</div>

<div>
{row.refresh_status}
</div>

<div>
{row.min_days}
</div>

<div>
{row.max_days}
</div>

<div>
{row.generated_product_count}
</div>

</div>

))
}

</div>

</div>

</div>

</section>

<section className="workspace-bottom">

<div className="bottom-header">

<div className="bottom-title">
Virtual Procurement Workspace
</div>

</div>

<div className="grid-placeholder">

AG GRID + VIRTUAL ITEMS
NEXT PHASE

</div>

</section>

</div>

);

}