export const CHAIN_NAME = "Polygon";
export const EXPLORER_BASE_URL = "https://polygonscan.com/tx/";

export function explorerTxUrl(txHash) {
  return `${EXPLORER_BASE_URL}${txHash}`;
}
