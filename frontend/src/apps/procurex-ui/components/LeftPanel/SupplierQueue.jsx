import { useEffect, useMemo, useState } from "react";

import "./SupplierQueue.css";

import SupplierRow from "./SupplierRow";

import {
  getSupplierQueue
} from "../../api/supplierApi";

import {
  loadWorkspaceContext
} from "../../utils/workspaceContext";

export default function SupplierQueue({

  selectedSupplier,
  onSelectSupplier

}) {

  const [
    suppliers,
    setSuppliers
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(false);

  useEffect(() => {

    loadSuppliers();

  }, []);

  async function loadSuppliers() {

    try {

      setLoading(true);

      const workspace =
        loadWorkspaceContext();

      if (!workspace) {

        console.error(
          "[SUPPLIER QUEUE] Workspace missing"
        );

        return;

      }

      const response =
        await getSupplierQueue(

          workspace.refresh_id,
          workspace.store_name

        );

      const rows =
        response?.data?.data || [];

      /*
        REMOVE DUPLICATE SUPPLIERS
        NEVER TRUST BACKEND UNIQUENESS
      */

      const uniqueRows =
        Array.from(

          new Map(

            rows.map((row, index) => [

              row.suppliercode ||
              row.supplierid ||
              `${row.suppliername}-${index}`,

              row

            ])

          ).values()

        );

      setSuppliers(uniqueRows);

      /*
        AUTO SELECT FIRST SUPPLIER
      */

      if (
        uniqueRows.length > 0 &&
        onSelectSupplier
      ) {

        onSelectSupplier(
          uniqueRows[0]
        );

      }

    } catch (err) {

      console.error(
        "[SUPPLIER LOAD ERROR]",
        err
      );

    } finally {

      setLoading(false);

    }

  }

  /*
    FAST ACTIVE LOOKUP
  */

  const activeSupplierKey =
    useMemo(() => {

      return (
        selectedSupplier?.suppliercode ||
        selectedSupplier?.supplierid ||
        selectedSupplier?.suppliername
      );

    }, [selectedSupplier]);

  return (

    <div className="supplier-queue">

      {/* HEADER */}

      <div className="supplier-header">

        <div className="supplier-title">

          SUPPLIERS

        </div>

        <div className="supplier-count">

          {suppliers.length}

        </div>

      </div>

      {/* BODY */}

      <div className="supplier-body">

        {

          loading && (

            <div className="supplier-loading">

              Loading suppliers...

            </div>

          )

        }

        {

          !loading &&
          suppliers.length === 0 && (

            <div className="supplier-loading">

              No suppliers found

            </div>

          )

        }

        {

          suppliers.map((row, index) => {

            const supplierKey =

              row.suppliercode ||
              row.supplierid ||
              `${row.suppliername}-${index}`;

            const isActive =

              activeSupplierKey ===
              supplierKey;

            return (

              <SupplierRow

                key={supplierKey}

                row={row}

                isActive={isActive}

                onClick={() =>

                  onSelectSupplier &&
                  onSelectSupplier(row)

                }

              />

            );

          })

        }

      </div>

    </div>

  );

}