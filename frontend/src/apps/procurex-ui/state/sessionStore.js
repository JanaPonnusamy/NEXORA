import { create } from "zustand";

const STORAGE_KEY =
  "nexora_procurex_session";

export const useSessionStore = create((set,get) => ({

  /* =========================================
     SESSION
  ========================================= */

  sessionRestored:false,

  lastSupplier:null,

  lastFocusedRow:0,

  lastScrollTop:0,

  lastFilter:"Pending",

  gridState:null,

  sessionStartedAt:Date.now(),

  /* =========================================
     SETTERS
  ========================================= */

  setLastSupplier:(supplier) => {

    set({
      lastSupplier:supplier
    });
  },

  setLastFocusedRow:(row) => {

    set({
      lastFocusedRow:row
    });
  },

  setLastScrollTop:(scrollTop) => {

    set({
      lastScrollTop:scrollTop
    });
  },

  setLastFilter:(filter) => {

    set({
      lastFilter:filter
    });
  },

  setGridState:(gridState) => {

    set({
      gridState
    });
  },

  setSessionRestored:(value) => {

    set({
      sessionRestored:value
    });
  },

  /* =========================================
     SAVE SESSION
  ========================================= */

  saveSession:() => {

    const state = get();

    const payload = {

      lastSupplier:
        state.lastSupplier,

      lastFocusedRow:
        state.lastFocusedRow,

      lastScrollTop:
        state.lastScrollTop,

      lastFilter:
        state.lastFilter,

      gridState:
        state.gridState,

      sessionStartedAt:
        state.sessionStartedAt
    };

    localStorage.setItem(

      STORAGE_KEY,

      JSON.stringify(payload)
    );

    console.log(
      "[SESSION] SAVED"
    );
  },

  /* =========================================
     RESTORE SESSION
  ========================================= */

  restoreSession:() => {

    try{

      const raw =
        localStorage.getItem(
          STORAGE_KEY
        );

      if(!raw){

        console.log(
          "[SESSION] EMPTY"
        );

        return;
      }

      const session =
        JSON.parse(raw);

      set({

        lastSupplier:
          session.lastSupplier,

        lastFocusedRow:
          session.lastFocusedRow || 0,

        lastScrollTop:
          session.lastScrollTop || 0,

        lastFilter:
          session.lastFilter || "Pending",

        gridState:
          session.gridState || null,

        sessionStartedAt:
          session.sessionStartedAt || Date.now(),

        sessionRestored:true
      });

      console.log(
        "[SESSION] RESTORED"
      );

    }catch(error){

      console.error(
        "[SESSION RESTORE ERROR]",
        error
      );
    }
  },

  /* =========================================
     CLEAR
  ========================================= */

  clearSession:() => {

    localStorage.removeItem(
      STORAGE_KEY
    );

    console.log(
      "[SESSION] CLEARED"
    );
  }

}));
