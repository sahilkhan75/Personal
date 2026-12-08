import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isCurrent = true;
        api.auth.current()
            .then((response) => {
                if (!isCurrent) return;
                setUser(response.user);
                setError("");
            })
            .catch((requestError) => {
                if (!isCurrent) return;
                if (requestError.status !== 401) {
                    setError(requestError.message || "Unable to load your account.");
                }
                setUser(null);
            })
            .finally(() => {
                if (isCurrent) setIsLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    const login = async (credentials) => {
        const response = await api.auth.login(credentials);
        setUser(response.user);
        setError("");
        return response.user;
    };

    const adminLogin = async (credentials) => {
        const response = await api.auth.adminLogin(credentials);
        setUser(response.user);
        setError("");
        return response.user;
    };

    const signup = async (details) => {
        const response = await api.auth.register(details);
        setUser(response.user);
        setError("");
        return response.user;
    };

    const logout = async () => {
        try {
            await api.auth.logout();
            setUser(null);
            setError("");
        } catch (requestError) {
            setError(requestError.message || "Unable to sign out.");
            return false;
        }
        return true;
    };

    const setDefaultAddressId = (defaultAddressId) => {
        setUser((current) => current && ({ ...current, defaultAddressId }));
    };

    const value = {
        user,
        isLoading,
        error,
        clearError: () => setError(""),
        login,
        adminLogin,
        signup,
        logout,
        setDefaultAddressId,
        isAuthenticated: Boolean(user),
        isAdmin: Boolean(user?.roles?.includes("ROLE_ADMIN")),
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
