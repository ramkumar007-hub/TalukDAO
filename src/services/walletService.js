import { sleep } from "./mockApi";
import { ethers } from "ethers";

const MOCK_ADDRESSES = {
  WalletConnect: "0xB7c981d88312B4eF4D4a0104cbD786f74C6201a7"
};

export async function connectWalletWithProvider(provider) {
  if (provider === "MetaMask" && typeof window !== "undefined" && window.ethereum) {
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum, "any");
      await browserProvider.send("eth_requestAccounts", []);
      const signer = await browserProvider.getSigner();
      const address = await signer.getAddress();
      const chainId = await browserProvider.send("eth_chainId", []);
      const role = chainId === "0x89" || chainId === "0x13881" ? "moderator" : "citizen";
      return { provider: "MetaMask", address, role, chainId };
    } catch (error) {
      console.error("MetaMask wallet sign-in failed", error);
      throw new Error("Connector failed. Please check MetaMask installation and permissions.");
    }
  }

  await sleep(350);
  const fallbackAddress = MOCK_ADDRESSES.WalletConnect;
  return { provider: "WalletConnect", address: fallbackAddress, role: "citizen" };
}

export async function disconnectWalletSession() {
  await sleep(120);
  return true;
}
