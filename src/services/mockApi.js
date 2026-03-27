export function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function fetchDaoStateFromStorage(storageKey, fallback) {
  await sleep(450);
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return {
      proposals: Array.isArray(parsed.proposals) ? parsed.proposals : fallback.proposals,
      votesCast: Number.isFinite(parsed.votesCast) ? parsed.votesCast : fallback.votesCast,
      recentTransactions: Array.isArray(parsed.recentTransactions)
        ? parsed.recentTransactions
        : fallback.recentTransactions ?? [],
      voteRegistry:
        parsed.voteRegistry && typeof parsed.voteRegistry === "object"
          ? parsed.voteRegistry
          : fallback.voteRegistry ?? {}
    };
  } catch {
    return fallback;
  }
}
