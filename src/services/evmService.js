import { BrowserProvider, Contract } from "ethers";
import talukDaoAbi from "../../contracts/abis/TalukDAO.json";

export function hasInjectedProvider() {
  return typeof window !== "undefined" && Boolean(window.ethereum);
}

export async function connectInjectedWallet() {
  if (!hasInjectedProvider()) {
    throw new Error("No injected wallet found");
  }
  const provider = new BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  return { provider, signer, address };
}

export function talukDaoContract(signerOrProvider, contractAddress) {
  return new Contract(contractAddress, talukDaoAbi, signerOrProvider);
}

