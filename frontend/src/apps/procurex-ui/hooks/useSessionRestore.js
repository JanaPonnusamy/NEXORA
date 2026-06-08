import { useEffect } from "react";

import { useSessionStore } from "../state/sessionStore";

export default function useSessionRestore() {

  const restoreSession =
    useSessionStore(
      state => state.restoreSession
    );

  const saveSession =
    useSessionStore(
      state => state.saveSession
    );

  useEffect(() => {

    // =====================================
    // RESTORE
    // =====================================

    restoreSession();

    // =====================================
    // AUTO SAVE
    // =====================================

    const interval = setInterval(() => {

      saveSession();

    },5000);

    // =====================================
    // BEFORE UNLOAD
    // =====================================

    const handleBeforeUnload = (event) => {

      saveSession();

      event.preventDefault();

      event.returnValue =
        "Restore procurement session?";
    };

    window.addEventListener(

      "beforeunload",

      handleBeforeUnload
    );

    // =====================================
    // CLEANUP
    // =====================================

    return () => {

      clearInterval(interval);

      window.removeEventListener(

        "beforeunload",

        handleBeforeUnload
      );
    };

  },[
    restoreSession,
    saveSession
  ]);
}
