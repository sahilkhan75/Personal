import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedAdminRoute() {
    const location = useLocation();

    const isAdminLoggedIn =
        sessionStorage.getItem("4b-admin-demo-auth") === "true";

    if (!isAdminLoggedIn) {
        return (
            <Navigate
                to="/admin/login"
                replace
                state={{ from: location }}
            />
        );
    }

    return <Outlet />;
}

export default ProtectedAdminRoute;