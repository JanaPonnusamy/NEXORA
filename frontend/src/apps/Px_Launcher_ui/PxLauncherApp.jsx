
import { useEffect, useState } from "react";

import LoginPanel from "./components/LoginPanel";
import LauncherDashboard from "./components/LauncherDashboard";

import "./styles/PxLauncher.css";

export default function PxLauncherApp() {

    const [user, setUser] =
        useState(null);

    const [stores, setStores] =
        useState([]);

    const [selectedStore, setSelectedStore] =
        useState(null);

    useEffect(() => {

        restoreSession();

    }, []);

    function restoreSession() {

        try {

            const savedUser =
                localStorage.getItem(
                    "px_user"
                );

            const savedStores =
                localStorage.getItem(
                    "px_stores"
                );

            if (
                savedUser &&
                savedUser !== "undefined"
            ) {

                const parsedUser =
                    JSON.parse(savedUser);

                setUser(parsedUser);

            }

            if (
                savedStores &&
                savedStores !== "undefined"
            ) {

                const parsedStores =
                    JSON.parse(savedStores);

                setStores(parsedStores);

                if (parsedStores.length) {

                    setSelectedStore(
                        parsedStores[0]
                    );

                }

            }

        } catch (err) {

            console.error(err);

            localStorage.clear();

        }

    }

    // =====================================================
    // LOGIN SCREEN
    // =====================================================

    if (!user) {

        return (

            <div className="login-screen">

                <LoginPanel
                    setUser={setUser}
                    setStores={setStores}
                    setSelectedStore={
                        setSelectedStore
                    }
                />

            </div>

        )

    }

    // =====================================================
    // DASHBOARD
    // =====================================================

    return (

        <LauncherDashboard
            user={user}
            stores={stores}
            selectedStore={selectedStore}
            setSelectedStore={setSelectedStore}
            setUser={setUser}
        />

    )

}
