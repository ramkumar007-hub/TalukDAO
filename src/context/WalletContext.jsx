import { createContext, useContext, useMemo, useState } from "react";
import { connectWalletWithProvider, disconnectWalletSession } from "../services/walletService";

const WalletContext = createContext(null);

function shortAddress(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function WalletProvider({ children }) {
  const [wallet, setWallet] = useState(null);
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);

  const connectWallet = async (provider) => {
    setIsConnectingWallet(true);
    const walletSession = await connectWalletWithProvider(provider);
    setWallet(walletSession);
    setIsConnectingWallet(false);
  };

  const disconnectWallet = async () => {
    setIsConnectingWallet(true);
    await disconnectWalletSession();
    setWallet(null);
    setIsConnectingWallet(false);
  };

  const value = useMemo(
    () => ({
      wallet,
      isConnected: Boolean(wallet),
      isConnectingWallet,
      userRole: wallet?.role ?? "guest",
      canModerate: wallet?.role === "moderator",
      connectedLabel: wallet ? `${shortAddress(wallet.address)} (${wallet.provider})` : "Connect Wallet",
      connectWallet,
      disconnectWallet
    }),
    [wallet, isConnectingWallet]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
}
