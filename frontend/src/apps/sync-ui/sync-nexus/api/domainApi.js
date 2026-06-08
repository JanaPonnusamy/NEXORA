const BASE_URL = "http://localhost:8000";

export const fetchDomains = async () => {
  try {
    const res = await fetch(`${BASE_URL}/sync/stores/tree`);
    const raw = await res.json();

    console.log("[TREE RAW]", raw);

    // 🔥 NORMALIZE BACKEND → UI FORMAT
    const domains = [];
    const stores = [];

    raw.forEach((d, i) => {
      const domainId = String(i + 1);

      domains.push({
        domainid: domainId,
        Domainname: d.name || d.domain
      });

      (d.stores || []).forEach(s => {
        stores.push({
          store_id: String(s.store_id),
          store_name: s.store_name,
          domain_id: domainId,
          status: s.status || "offline"  // ✅ ADD THIS
        });
      });
    });

    console.log("[TREE NORMALIZED]", { domains, stores });

    return { domains, stores };

  } catch (e) {
    console.error("[TREE ERROR]", e);
    return { domains: [], stores: [] };
  }
};
