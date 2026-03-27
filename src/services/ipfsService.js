import { sleep } from "./mockApi";

export async function uploadProposalAttachment(fileName) {
  await sleep(240);
  const cid = `bafybeigdyr${Date.now().toString(16)}`;
  return {
    cid,
    gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
    fileName
  };
}
