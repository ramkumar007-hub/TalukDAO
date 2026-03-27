import { sleep } from "./mockApi";

const SESSION_KEY = "talukdao.auth.session";
const REGISTRY_KEY = "talukdao.auth.registry";

// Hardcoded baseline accounts — always available
const BASELINE_USERS = [
  { email: "admin@talukdao.in", password: "admin123", name: "Admin User", role: "moderator" },
  { email: "citizen@talukdao.in", password: "citizen123", name: "Civic Citizen", role: "citizen" },
  { email: "demo@talukdao.in", password: "demo", name: "Demo User", role: "citizen" },
];

// Load persisted registered users from localStorage and merge with baseline
function loadRegistry() {
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    const persisted = raw ? JSON.parse(raw) : [];
    // Merge: baseline takes precedence for existing emails
    const combined = [...BASELINE_USERS];
    persisted.forEach((u) => {
      if (!combined.some((b) => b.email === u.email)) {
        combined.push(u);
      }
    });
    return combined;
  } catch {
    return [...BASELINE_USERS];
  }
}

function saveRegisteredUser(user) {
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    const persisted = raw ? JSON.parse(raw) : [];
    if (!persisted.some((u) => u.email === user.email)) {
      persisted.push(user);
    }
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(persisted));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

// Derive a deterministic pseudo-address from email using a simple hash
function deriveAddress(email) {
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = ((hash << 5) - hash + email.charCodeAt(i)) | 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, "0");
  return "0x" + (hex.repeat(5)).slice(0, 40);
}

export function loadSavedSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function loginWithEmail({ email, password }) {
  await sleep(500);

  const emailNorm = email.trim().toLowerCase();
  const registry = loadRegistry();
  const user = registry.find(
    (u) => u.email === emailNorm && u.password === password
  );

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  const session = {
    email: user.email,
    name: user.name,
    role: user.role,
    address: deriveAddress(user.email),
    loginAt: Date.now(),
  };

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function registerWithEmail({ email, password, name }) {
  await sleep(600);

  const emailNorm = email.trim().toLowerCase();
  const registry = loadRegistry();

  if (registry.some((u) => u.email === emailNorm)) {
    throw new Error("An account with this email already exists.");
  }

  if (!password || password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const displayName = (name || "").trim() || emailNorm.split("@")[0];
  const session = {
    email: emailNorm,
    name: displayName,
    role: "citizen",
    address: deriveAddress(emailNorm),
    loginAt: Date.now(),
  };

  // Persist so the user can log back in after a page reload
  saveRegisteredUser({ email: emailNorm, password, name: displayName, role: "citizen" });
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function logoutSession() {
  await sleep(100);
  sessionStorage.removeItem(SESSION_KEY);
}
