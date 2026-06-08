import React, { useState, useEffect, useRef } from "react";
import Header from "/src/apps/stock-ui/components/Header/Header.jsx";
import Footer from "/src/apps/stock-ui/components/Footer/Footer.jsx";
import SearchBar from "/src/apps/stock-ui/components/SearchBar/SearchBar.jsx";
import StoreGrid from "/src/apps/stock-ui/components/StoreGrid/StoreGrid.jsx";
import BottomPanel from "/src/apps/stock-ui/components/BottomPanel/BottomPanel.jsx";
import "./dashboard.css";

import {
  fetchStoreProducts,
  fetchBatch,
  fetchPurchase,
  fetchSales,
  fetchChart,
} from "../api/api";

export default function Dashboard() {

  const [search, setSearch] = useState("");
  const [onlyStock, setOnlyStock] = useState(false);
  const [storeData, setStoreData] = useState({});
  const [selected, setSelected] = useState(null);

  const [batch, setBatch] = useState([]);
  const [purchase, setPurchase] = useState([]);
  const [sales, setSales] = useState([]);
  const [chart, setChart] = useState([]);

  const [loading, setLoading] = useState(false);

  const stores = ["NMW","NMC","NMA","NMS","NMG","NMV"];

  const cacheRef = useRef({});
  const CACHE_TTL = 30000; // 🔥 30 sec

  function cleanText(val){
    if(!val) return "";
    return String(val).replace(/\s+/g, " ").trim();
  }

  // ================= SEARCH =================
  useEffect(() => {

    const controller = new AbortController();

    const timer = setTimeout(async () => {

      if (!search || search.trim().length < 2) {
        setStoreData({});
        return;
      }

      try {
        const responses = await Promise.all(
          stores.map(s => fetchStoreProducts(s, search, onlyStock, controller.signal))
        );

        const result = {};

        responses.forEach((res, i) => {
          const store = stores[i];

          result[store] = (res || []).map(d => ({
            name: cleanText(d.ProductName) || ("[" + d.ProductCode + "]"),
            stock: parseFloat(String(d.TotalStock).replace(/[^0-9.]/g, "")) || 0,
            code: d.ProductCode,
            unit: cleanText(d.Unit || "")
          }));
        });

        setStoreData(result);

      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("❌ SEARCH ERROR", err);
        }
      }

    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };

  }, [search, onlyStock]);

  // ================= AUTO SELECT =================
  useEffect(() => {
    const firstStore = stores.find(s => storeData[s]?.length > 0);
    const first = firstStore ? storeData[firstStore][0] : null;

    if (first && search && search.length >= 2) {
      setSelected({
        store: firstStore,
        code: first.code,
        name: first.name,
        stock: first.stock
      });
    }
  }, [storeData]);

  // ================= MAIN DATA =================
  useEffect(() => {

    if (!selected) return;

    let cancelled = false;

    const key = `${selected.store}_${selected.code}`;
    const cached = cacheRef.current[key];

    async function loadAll() {

      // 🔥 CACHE WITH TTL
      if (cached && (Date.now() - cached.ts < CACHE_TTL)) {
        setBatch(cached.batch);
        setPurchase(cached.purchase);
        setSales(cached.sales);
        setChart(cached.chart);
        return;
      }

      setLoading(true);

      try {
        const [b, p, s, c] = await Promise.all([
          fetchBatch(selected.store, selected.code),
          fetchPurchase(selected.store, selected.code),
          fetchSales(selected.store, selected.code),
          fetchChart(selected.store, selected.code),
        ]);

        if (cancelled) return;

        const data = {
          batch: b || [],
          purchase: p || [],
          sales: s || [],
          chart: c || [],
          ts: Date.now()
        };

        cacheRef.current[key] = data;

        setBatch(data.batch);
        setPurchase(data.purchase);
        setSales(data.sales);
        setChart(data.chart);

      } catch (err) {
        if (!cancelled) {
          console.error("❌ DATA LOAD ERROR", err);
          setBatch([]);
          setPurchase([]);
          setSales([]);
          setChart([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAll();

    return () => { cancelled = true };

  }, [selected]);

  // ================= SELECT =================
  const handleSelect = (item) => {
    setSelected({
      store: item.store,
      code: item.code,
      name: item.name,
      stock: item.stock
    });
  };

  return (
    <div className="stock-root">
      <div className="app-grid">

        <Header />

        <SearchBar 
          onSearch={setSearch} 
          selected={selected} 
          onToggleStock={setOnlyStock} 
        />

        <StoreGrid
          data={storeData}
          selected={selected}
          onSelect={handleSelect}
        />

        <BottomPanel
          batch={batch}
          purchase={purchase}
          sales={sales}
          chart={chart}
          selected={selected}
          loading={loading}
        />

        <Footer />

      </div>
    </div>
  );
}