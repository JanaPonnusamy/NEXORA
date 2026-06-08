const BASE = "http://127.0.0.1:8000";
const TIMEOUT = 15000;

/* ============================================================
   CORE FETCH WRAPPER (ROBUST)
============================================================ */
async function apiGet(url, signal) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const res = await fetch(url, {
      signal: signal || controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      console.error("API ERROR:", res.status, url);
      return [];
    }

    const data = await res.json();

    // 🔥 normalize response
    if (Array.isArray(data)) return data;
    if (data?.data && Array.isArray(data.data)) return data.data;

    return [];

  } catch (err) {
    clearTimeout(timeout);

    if (err.name !== "AbortError") {
      console.error("NETWORK ERROR:", err, url);
    }

    return [];
  }
}

/* ============================================================
   STORE GRID
============================================================ */
export function fetchStoreProducts(store, q = "", onlyStock = false, signal) {
  if (!store) return Promise.resolve([]);

  return apiGet(
    `${BASE}/products/store?store=${encodeURIComponent(store)}&q=${encodeURIComponent(q)}&onlyStock=${onlyStock ? 1 : 0}`,
    signal
  );
}

/* ============================================================
   BATCH
============================================================ */
export function fetchBatch(store, product, signal) {
  if (!store || !product) return Promise.resolve([]);

  return apiGet(
    `${BASE}/products/batch?store=${encodeURIComponent(store)}&product=${encodeURIComponent(product)}`,
    signal
  );
}

/* ============================================================
   PURCHASE
============================================================ */
export function fetchPurchase(store, product, signal) {
  if (!store || !product) return Promise.resolve([]);

  return apiGet(
    `${BASE}/products/purchase?store=${encodeURIComponent(store)}&product=${encodeURIComponent(product)}`,
    signal
  );
}

/* ============================================================
   SALES
============================================================ */
export function fetchSales(store, product, signal) {
  if (!store || !product) return Promise.resolve([]);

  return apiGet(
    `${BASE}/products/sales?store=${encodeURIComponent(store)}&product=${encodeURIComponent(product)}`,
    signal
  );
}

/* ============================================================
   BILL ITEMS
============================================================ */
export function fetchBill(store, bnumber, billDate, signal) {
  if (!store || !bnumber || !billDate) return Promise.resolve([]);

  const d = new Date(billDate);

  const formatted =
    d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");

  return apiGet(
    `${BASE}/products/bill?store=${encodeURIComponent(store)}&bnumber=${encodeURIComponent(bnumber)}&billDate=${formatted}`,
    signal
  );
}

/* ============================================================
   CHART
============================================================ */
export function fetchChart(store, product, signal) {
  if (!store || !product) return Promise.resolve([]);

  return apiGet(
    `${BASE}/products/chart?store=${encodeURIComponent(store)}&product=${encodeURIComponent(product)}`,
    signal
  );
}