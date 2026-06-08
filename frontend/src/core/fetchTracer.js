export const installFetchTracer = () => {
  const originalFetch = window.fetch;

  window.fetch = async (...args) => {
    const input = args[0];

    const fullUrl = new URL(
      typeof input === "string" ? input : input.url,
      window.location.origin
    ).href;

    console.group("🚀 FETCH TRACE");
    console.log("FULL URL:", fullUrl);

    console.trace("CALL STACK");

    try {
      const res = await originalFetch(...args);

      console.log("STATUS:", res.status);

      const clone = res.clone();
      const text = await clone.text();

      console.log("RAW:", text.slice(0, 200));

      if (text.startsWith("<!DOCTYPE")) {
        console.error("❌ HTML RESPONSE DETECTED");
      }

      console.groupEnd();
      return res;

    } catch (err) {
      console.error("❌ FETCH ERROR:", err);
      console.groupEnd();
      throw err;
    }
  };
};