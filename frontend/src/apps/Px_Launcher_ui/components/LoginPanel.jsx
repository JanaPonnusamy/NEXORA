
import { useState } from "react";

import {
    login
} from "../api/sessionApi";

export default function LoginPanel({
    setUser,
    setStores,
    setSelectedStore
}) {

    const [username, setUsername] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    async function handleLogin() {

        try {

            setLoading(true);

            setError("");

            const response =
                await login({
                    username,
                    password
                });

            const payload =
                response.data.data;

            const token =
                payload.token;

            const user =
                payload.user;

            const stores =
                payload.stores || [];

            localStorage.setItem(
                "px_token",
                token
            );

            localStorage.setItem(
                "px_user",
                JSON.stringify(user)
            );

            localStorage.setItem(
                "px_stores",
                JSON.stringify(stores)
            );

            setUser(user);

            setStores(stores);

            if (stores.length) {

                setSelectedStore(
                    stores[0]
                );

            }

        } catch (err) {

            console.error(err);

            setError(
                "Invalid username or password"
            );

        } finally {

            setLoading(false);

        }

    }

    return (

        <div className="login-card">

            <div className="login-logo">
                NEXORA
            </div>

            <div className="login-title">
                ProcureX Launcher
            </div>

            <input
                className="login-input"
                value={username}
                onChange={(e)=>
                    setUsername(
                        e.target.value
                    )
                }
                placeholder="Username"
            />

            <input
                className="login-input"
                type="password"
                value={password}
                onChange={(e)=>
                    setPassword(
                        e.target.value
                    )
                }
                placeholder="Password"
            />

            {

                error && (

                    <div className="login-error">
                        {error}
                    </div>

                )

            }

            <button
                className="login-button"
                onClick={handleLogin}
                disabled={loading}
            >

                {

                    loading
                    ? "AUTHENTICATING..."
                    : "LOGIN"

                }

            </button>

        </div>

    )

}
