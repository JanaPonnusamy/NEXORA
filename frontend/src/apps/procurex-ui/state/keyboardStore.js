import { create } from "zustand";

export const useKeyboardStore = create((set,get) => ({

  activeRowIndex:0,

  focusZone:"grid",

  lastAction:null,

  setActiveRow:(index) => {

    set({
      activeRowIndex:index
    });
  },

  setFocusZone:(zone) => {

    set({
      focusZone:zone
    });
  },

  setLastAction:(action) => {

    set({
      lastAction:action
    });
  }

}));
