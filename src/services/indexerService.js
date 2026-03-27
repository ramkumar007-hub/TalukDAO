import { fetchDaoStateFromStorage } from "./mockApi";

export async function fetchIndexedDaoState(storageKey, fallbackState) {
  return fetchDaoStateFromStorage(storageKey, fallbackState);
}
