// =========================================================
// PROCUREX WORKSPACE CONTEXT ENGINE
// =========================================================

const STORAGE_KEY =
    "px_workspace_context";

// =========================================================
// LOAD
// =========================================================

export function loadWorkspaceContext(){

    try{

        const raw =
            localStorage.getItem(
                STORAGE_KEY
            );

        if(!raw){
            return null;
        }

        return JSON.parse(raw);

    }catch(error){

        console.error(
            "[WORKSPACE CONTEXT ERROR]",
            error
        );

        return null;
    }
}

// =========================================================
// VALIDATE
// =========================================================

export function validateWorkspaceContext(
    context
){

    if(!context){
        return false;
    }

    if(!context.store_id){
        return false;
    }

    if(!context.cycle_id){
        return false;
    }

    if(!context.refresh_id){
        return false;
    }

    return true;
}
