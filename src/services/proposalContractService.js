import { sleep } from "./mockApi";

function txHash(prefix) {
  return `0x${prefix}${Date.now().toString(16).slice(-10)}`;
}

export async function castVoteTx({ proposalId, delta }) {
  await sleep(250);
  return { proposalId, delta, txHash: txHash("vote") };
}

export async function addCommentTx({ proposalId, content }) {
  await sleep(220);
  return { proposalId, content, txHash: txHash("comm") };
}

export async function updateStatusTx({ proposalId, status }) {
  await sleep(300);
  return { proposalId, status, txHash: txHash("stat") };
}

export async function createProposalTx({ title, community, description, durationDays }) {
  await sleep(380);
  return { title, community, description, durationDays, txHash: txHash("prop") };
}
