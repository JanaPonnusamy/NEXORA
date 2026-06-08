import { useEffect } from "react";

export default function useViewportResize() {

  useEffect(() => {

    const handleResize = () => {

      console.log(
        "[PROCUREX] VIEWPORT RESIZE",
        window.innerWidth,
        window.innerHeight
      );
    };

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {

      window.removeEventListener(
        "resize",
        handleResize
      );
    };

  },[]);
}
