
export default function HeaderBar({
    user,
    stores,
    selectedStore,
    setSelectedStore,
    setUser
}) {

    function handleLogout() {

        localStorage.clear();

        setUser(null);

        window.location.reload();

    }

    return (

        <div className="header-bar">

            <div className="header-logo">
                NEXORA
            </div>

            <div className="header-right">

                <select
                    className="store-dropdown"
                    value={
                        selectedStore?.StoreName || ""
                    }
                    onChange={(e)=>{

                        const selected =
                            stores.find(
                                x =>
                                    x.StoreName ===
                                    e.target.value
                            );

                        setSelectedStore(
                            selected
                        );

                    }}
                >

                    {

                        stores.map((store, index) => (

                            <option
                                key={store.store_id ||
                                    store.StoreName ||
                                    index}
                                value={store.StoreName}
                            >

                                {store.StoreName}

                            </option>

                        ))

                    }

                </select>

                <div className="user-badge">
                    {user.username}
                </div>

                <div className="role-badge">
                    {user.role}
                </div>

                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    LOGOUT
                </button>

            </div>

        </div>

    )

}
