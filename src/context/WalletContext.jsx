import { createContext, useContext, useMemo, useState } from "react";
import { loginWithEmail, registerWithEmail, logoutSession, loadSavedSession } from "../services/authService";

const AuthContext = createContext(null);

// ─── Provider ────────────────────────────────────────────────
export function WalletProvider({ children }) {
  const [user, setUser] = useState(() => loadSavedSession());
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);
  const [authError, setAuthError] = useState("");

  // `connectWallet` is now called with { email, password, isRegister?, name? }
  const connectWallet = async (credentials) => {
    setIsConnectingWallet(true);
    setAuthError("");
    try {
      const session = credentials.isRegister
        ? await registerWithEmail(credentials)
        : await loginWithEmail(credentials);
      setUser(session);
    } catch (err) {
      setAuthError(err.message ?? "Authentication failed.");
    } finally {
      setIsConnectingWallet(false);
    }
  };

  const disconnectWallet = async () => {
    setIsConnectingWallet(true);
    await logoutSession();
    setUser(null);
    setAuthError("");
    setIsConnectingWallet(false);
  };

  const clearAuthError = () => setAuthError("");

  const value = useMemo(
    () => ({
      // Kept identical to old WalletContext API so DaoContext/pages don't break
      wallet: user ? { address: user.address, role: user.role, provider: "email" } : null,
      isConnected: Boolean(user),
      isConnectingWallet,
      userRole: user?.role ?? "guest",
      canModerate: user?.role === "moderator",
      connectedLabel: user ? user.name || user.email : "Log In",
      connectWallet,
      disconnectWallet,
      // Email-specific extras
      userEmail: user?.email ?? "",
      userName: user?.name ?? "",
      authError,
      clearAuthError,
    }),
    [user, isConnectingWallet, authError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Keep old hook name so all imports stay intact
export function useWallet() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
}
