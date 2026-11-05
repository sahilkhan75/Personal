
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

const AuthContext = createContext(null);

const CUSTOMER_STORAGE_KEY = "4b-demo-customer";

export function AuthProvider({ children }) {

    // Restore the demo customer profile after refresh
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem(CUSTOMER_STORAGE_KEY);

            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    // Save customer profile whenever authentication changes
    useEffect(() => {
        try {
            if (user) {
                localStorage.setItem(
                    CUSTOMER_STORAGE_KEY,
                    JSON.stringify(user)
                );
            } else {
                localStorage.removeItem(CUSTOMER_STORAGE_KEY);
            }
        } catch (error) {
            console.error("Unable to save customer session:", error);
        }
    }, [user]);

    // Customer login
    function login(userData) {
        setUser({
            ...userData,
            email: userData.email.trim().toLowerCase(),
        });
    }

    // Customer registration
    function signup(userData) {
        setUser({
            ...userData,
            email: userData.email.trim().toLowerCase(),
        });
    }

    // Customer logout
    function logout() {
        setUser(null);
    }

    const value = {
        user,
        login,
        signup,
        logout,
        isAuthenticated: Boolean(user),
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
