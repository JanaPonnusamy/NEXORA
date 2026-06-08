import {
  useEffect,
  useState
} from "react";

import "./procure.layout.css";

import "../styles/procure.theme.css";

import ProcureHeader from "../components/Header/ProcureHeader";
import LeftPanel from "../components/LeftPanel/LeftPanel";
import CenterPanel from "../components/CenterPanel/CenterPanel";
import RightPanel from "../components/RightPanel/RightPanel";
import ProcureFooter from "../components/Footer/ProcureFooter";

import WorkspaceLanding from "../components/WorkspaceLanding/WorkspaceLanding";

import {
  loadWorkspaceContext
} from "../utils/workspaceContext";

import {
  getSupplierProducts
} from "../api/productApi";

export default function ProcureLayout(){

  const [
    layoutMode,
    setLayoutMode
  ] = useState("left-focus");

  const [
    selectedSupplier,
    setSelectedSupplier
  ] = useState(null);

  const [
    supplierProducts,
    setSupplierProducts
  ] = useState([]);

  const [
    loadingProducts,
    setLoadingProducts
  ] = useState(false);

  const [
    workspaceOpened,
    setWorkspaceOpened
  ] = useState(false);

  const [
    selectedStore,
    setSelectedStore
  ] = useState("");

  const [
    selectedCycle,
    setSelectedCycle
  ] = useState("");

  const [
    selectedRefresh,
    setSelectedRefresh
  ] = useState(null);

  useEffect(() => {

    const workspace =
      loadWorkspaceContext();

    if(
      workspace?.store_id &&
      workspace?.cycle_id &&
      workspace?.refresh_id
    ){
      setWorkspaceOpened(true);
    }

  }, []);

  async function loadSupplierProducts(
    supplier
  ){

    if(!supplier){
      return;
    }

    try{

      setLoadingProducts(true);

      const workspace =
        loadWorkspaceContext();

      const response =
        await getSupplierProducts(

          workspace.refresh_id,

          supplier.suppliercode,

          workspace.store_name
        );

      const rows =
        response?.data?.data || [];

      const normalizedRows =

        rows.map((row,index)=>({

          sno:index + 1,

          product_name:
            row.product_name ||
            row.product ||
            "",

          suggested_qty:
            Number(
              row.suggested_qty || 0
            ),

          final_qty:
            Number(
              row.final_qty ||
              row.suggested_qty ||
              0
            ),

          accepted_qty:
            Number(
              row.accepted_qty || 0
            ),

          hold_mode:
            row.hold_mode || "",

          status:
            (
              row.status ||
              "PENDING"
            ).toUpperCase(),

          change_supplier:"⟳",

          remove_row:"✕",

          pack:
            row.pack || "",

          sub_location:
            row.sub_location || "",

          stock:
            Number(
              row.stock || 0
            ),

          movement:
            row.movement || "",

          sales_90d:
            Number(
              row.sales_90d || 0
            ),

          last_purchase_qty:
            Number(
              row.last_purchase_qty || 0
            ),

          last_purchase_date:
            row.last_purchase_date || "",

          margin:
            row.margin || ""

        }));

      setSupplierProducts(
        normalizedRows
      );

    }catch(error){

      console.error(
        "[PRODUCT LOAD ERROR]",
        error
      );

      setSupplierProducts([]);

    }finally{

      setLoadingProducts(false);
    }
  }

  function handleSelectSupplier(
    supplier
  ){

    setSelectedSupplier(
      supplier
    );

    loadSupplierProducts(
      supplier
    );
  }

  function handleOpenWorkspace(){

    setWorkspaceOpened(true);
  }

  if(!workspaceOpened){

    return (

      <WorkspaceLanding

        stores={[]}

        cycles={[]}

        refreshes={[]}

        selectedStore={
          selectedStore
        }

        selectedCycle={
          selectedCycle
        }

        selectedRefresh={
          selectedRefresh
        }

        onStoreChange={
          setSelectedStore
        }

        onCycleChange={
          setSelectedCycle
        }

        onRefreshChange={(value)=>{

          setSelectedRefresh({
            refresh_id:value,
            status:"ACTIVE"
          });

        }}

        onOpenWorkspace={
          handleOpenWorkspace
        }

      />

    );
  }

  return (

    <div className={`procure-root ${layoutMode}`}>

      <header className="px-header">

        <ProcureHeader
          selectedSupplier={
            selectedSupplier
          }
        />

      </header>

      <main className="px-body">

        <aside
          className="px-left panel-fade"
          onMouseEnter={() =>
            setLayoutMode("left-focus")
          }
        >

          <LeftPanel

            selectedSupplier={
              selectedSupplier
            }

            onSelectSupplier={
              handleSelectSupplier
            }

          />

        </aside>

        <section
          className="px-center panel-fade"
          onMouseEnter={() =>
            setLayoutMode("center-focus")
          }
        >

          <CenterPanel

            selectedSupplier={
              selectedSupplier
            }

            rowData={
              supplierProducts
            }

            loading={
              loadingProducts
            }

          />

        </section>

        <aside className="px-right panel-fade">

          <RightPanel
            selectedSupplier={
              selectedSupplier
            }
          />

        </aside>

      </main>

      <footer className="px-footer">

        <ProcureFooter />

      </footer>

    </div>
  );
}