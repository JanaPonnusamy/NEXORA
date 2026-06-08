export function validateAcceptedQty(

finalQty,
acceptedQty

){

if(
Number(acceptedQty) >
Number(finalQty)
){

return false;
}

return true;
}
