import { useEffect, useState } from "react";
import { useSyncStore } from "../../state/useSyncStore";
import { fetchDomains } from "../../api/domainApi";

import DomainCard from "./DomainCard";
import "./CommandPost.css";

export default function CommandPost() {

  const storeStatus = useSyncStore(s => s.storeStatus);

  const [domains, setDomains] = useState([]);
  const [stores, setStores] = useState([]);

  // ================= LOAD FROM HO =================
  useEffect(() => {
    loadTree();
  }, []);

  const loadTree = async () => {
    const res = await fetchDomains();

    setDomains(res.domains || []);
    setStores(res.stores || []);
  };

  // ================= MERGE WS STATUS =================
  const normalizedStores = stores.map(s => ({
    store_id: s.store_id || s.StoreCode,
    store_name: s.store_name || s.StoreName,
    domain_id: s.domain_id || s.DomainId,
  }));

  const mergedStores = normalizedStores.map(s => ({
    ...s,
    online: storeStatus[s.store_id] === true
  }));
  // ================= GROUP BY DOMAIN =================
  const domainMap = {};

  mergedStores.forEach(s => {
    if (!domainMap[s.domain_id]) {
      domainMap[s.domain_id] = [];
    }
    domainMap[s.domain_id].push(s);
  });

  return (
    <div className="cp-root">

      <div className="cp-header">COMMAND POST</div>

      <div className="cp-scroll">

        {domains.map(d => (
          <DomainCard
            key={d.domainid}
            title={d.Domainname}
            stores={domainMap[d.domainid] || []}
          />
        ))}

      </div>

    </div>
  );
}