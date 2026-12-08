import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedAdminRoute() {
    const location = useLocation();
    const { isAdmin, isLoading } = useAuth();

    if (isLoading) {
        return (
            <main className="flex min-h-[65vh] items-center justify-center text-sm text-neutral-500">
                Loading your account…
            </main>
        );
    }

    if (!isAdmin) {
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