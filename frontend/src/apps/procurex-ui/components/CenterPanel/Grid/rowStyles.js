export const rowClassRules = {

"px-row-pending":
(params)=> params.data?.status === "PENDING",

"px-row-assigned":
(params)=> params.data?.status === "ASSIGNED",

"px-row-partial":
(params)=> params.data?.status === "PARTIAL",

"px-row-skipped":
(params)=> params.data?.status === "SKIPPED",

"px-row-failed":
(params)=> params.data?.status === "FAILED",

};
