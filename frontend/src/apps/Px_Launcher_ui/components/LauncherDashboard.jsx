
import { useEffect, useState } from "react";

import HeaderBar from "./HeaderBar";
import CycleGrid from "./CycleGrid";
import RefreshGrid from "./RefreshGrid";
import WorkspaceLoader from "./WorkspaceLoader";

import {
    getCycles,
    getRefreshes
} from "../api/sessionApi";

export default function LauncherDashboard({
    user,
    stores,
    selectedStore,
    setSelectedStore,
    setUser
}) {

    const [cycles, setCycles] =
        useState([]);

    const [refreshes, setRefreshes] =
        useState([]);

    const [selectedCycle, setSelectedCycle] =
        useState(null);

    const [selectedRefresh, setSelectedRefresh] =
        useState(null);

    const [loadingCycles, setLoadingCycles] =
        useState(false);

    const [loadingRefreshes, setLoadingRefreshes] =
        useState(false);

    useEffect(() => {

        if (selectedStore) {

            loadCycles(
                selectedStore.StoreName
            );

        }

    }, [selectedStore]);

    useEffect(() => {

        if (selectedCycle) {

            loadRefreshes(
                selectedCycle.id
            );

        }

    }, [selectedCycle]);

    async function loadCycles(storeName) {

        try {

            const token =
                localStorage.getItem(
                    "px_token"
                );

            setLoadingCycles(true);

            const response =
                await getCycles(
                    storeName,
                    token
                );

            const rows =
                response.data.data || [];

            setCycles(rows);

            const active =
                rows.find(
                    x =>
                        x.cycle_status ===
                        "ACTIVE"
                );

            if (active) {

                setSelectedCycle(active);

            }

        } catch (err) {

            console.error(err);

        } finally {

            setLoadingCycles(false);

        }

    }

    async function loadRefreshes(cycleId) {

        try {

            const token =
                localStorage.getItem(
                    "px_token"
                );

            setLoadingRefreshes(true);

            const response =
                await getRefreshes(
                    cycleId,
                    token
                );

            const rows =
                response.data.data || [];

            setRefreshes(rows);

            const active =
                rows.find(
                    x =>
                        x.refresh_status ===
                        "ACTIVE"
                );

            if (active) {

                setSelectedRefresh(active);

            }

        } catch (err) {

            console.error(err);

        } finally {

            setLoadingRefreshes(false);

        }

    }

    return (

        <div className="launcher-dashboard">

            <HeaderBar
                user={user}
                stores={stores}
                selectedStore={selectedStore}
                setSelectedStore={setSelectedStore}
                setUser={setUser}
            />

            <div className="dashboard-body">

                <div className="dashboard-card">

                    <div className="card-title">
                        ORDER CYCLES
                    </div>

                    <CycleGrid
                        cycles={cycles}
                        loading={loadingCycles}
                        selectedCycle={selectedCycle}
                        onSelectCycle={setSelectedCycle}
                    />

                </div>

                <div className="dashboard-card">

                    <div className="card-title">
                        REFRESH LIST
                    </div>

                    <RefreshGrid
                        refreshes={refreshes}
                        loading={loadingRefreshes}
                        selectedRefresh={selectedRefresh}
                        onSelectRefresh={setSelectedRefresh}
                    />

                </div>

                <div className="dashboard-card">

                    <WorkspaceLoader
                        selectedStore={selectedStore}
                        selectedCycle={selectedCycle}
                        selectedRefresh={selectedRefresh}
                    />

                </div>

            </div>

        </div>

    )

}
