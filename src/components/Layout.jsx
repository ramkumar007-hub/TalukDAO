import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { useDao } from "../context/DaoContext";

/* ─── Icons (inline SVG) ─────────────────────────────────── */
const HomeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
);
const TrendingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>
);
const CommunityIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
);
const FlameIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"/></svg>
);
const AnalyticsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H7v-2h5v2zm5-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
);
const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>
);
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
);
const WalletIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>
);
const ShieldIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 12c-2.67 0-5-1.33-5-4v-1h10v1c0 2.67-2.33 4-5 4z"/></svg>
);
const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
);

const talukCommunities = [
  { name: "Sriperumbudur Taluk", members: 1824 },
  { name: "Walajabad Taluk", members: 2145 },
  { name: "Kundrathur Taluk", members: 1330 },
  { name: "Poonamallee Taluk", members: 965 },
];

const COMMUNITY_COLORS = [
  "bg-palette-darkest", "bg-palette-dark", "bg-palette-mid", "bg-accent", "bg-palette-muted"
];

function CommunityAvatar({ name, size = 6 }) {
  const idx = name.charCodeAt(0) % COMMUNITY_COLORS.length;
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full ${COMMUNITY_COLORS[idx]} text-white font-bold text-xs`}
      style={{ width: size * 4, height: size * 4, fontSize: size * 1.6 }}
    >
      {name[0]}
    </span>
  );
}

/* ─── Left Nav Sidebar ─────────────────────────────────── */
function LeftSidebar({ onClose }) {
  const { canModerate } = useWallet();
  const navItems = [
    ["Home", "/", <HomeIcon />],
    ["Popular", "/proposals", <FlameIcon />],
    ["Communities", "/communities", <CommunityIcon />],
    ["How It Works", "/how-it-works", <TrendingIcon />],
    ["Analytics", "/analytics", <AnalyticsIcon />],
  ];

  if (canModerate) {
    navItems.push(["Mod Queue", "/admin", <ShieldIcon />]);
  }

  return (
    <nav className="py-4 px-2">
      <div className="section-label">Feeds</div>
      {navItems.map(([label, to, icon]) => (
        <NavLink
          key={to}
          to={to}
          onClick={onClose}
          className={({ isActive }) =>
            `nav-link ${isActive ? "bg-ui-base-2 font-semibold text-ui-orange" : ""}`
          }
        >
          <span className="text-ui-text-muted">{icon}</span>
          {label}
        </NavLink>
      ))}

      <div className="mt-4 mb-2 border-t border-ui-border" />
      <div className="section-label">Communities</div>

      {talukCommunities.map((c) => (
        <Link
          key={c.name}
          to="/communities"
          onClick={onClose}
          className="nav-link"
        >
          <CommunityAvatar name={c.name} size={5} />
          <span className="truncate text-sm">t/{c.name.replace(" ", "")}</span>
        </Link>
      ))}

      <div className="mt-4 mb-2 border-t border-ui-border" />
      <Link to="/create-proposal" onClick={onClose} className="btn-primary w-full text-center mt-2 block">
        + Create Proposal
      </Link>
    </nav>
  );
}

/* ─── Right Info Sidebar ───────────────────────────────── */
function RightSidebar() {
  return (
    <aside className="space-y-3">
      {/* About TalukDAO */}
      <div className="sidebar-widget">
        <div className="h-10 rounded-card bg-gradient-to-r from-palette-dark to-palette-mid mb-3 -mx-3 -mt-3 rounded-t-community" />
        <div className="flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white font-extrabold text-sm border-2 border-white -mt-6">TD</div>
          <p className="font-bold text-sm text-ui-text">TalukDAO</p>
        </div>
        <p className="text-xs text-ui-text-muted mb-3">
          Decentralized civic governance for Karnataka taluks. Vote on proposals, discuss issues, and shape your community.
        </p>
        <div className="flex justify-between text-center mb-3">
          <div>
            <p className="font-bold text-sm">6,264</p>
            <p className="text-xs text-ui-text-muted">Members</p>
          </div>
          <div>
            <p className="font-bold text-sm">30</p>
            <p className="text-xs text-ui-text-muted">Active proposals</p>
          </div>
        </div>
        <Link to="/create-proposal" className="btn-primary w-full text-center block">
          Create Proposal
        </Link>
      </div>

      {/* Rules */}
      <div className="sidebar-widget">
        <p className="font-bold text-sm mb-2">Community Rules</p>
        {[
          "Be civil and respectful",
          "Keep posts relevant to your taluk",
          "No spam or duplicate proposals",
          "Cite sources for public claims",
        ].map((rule, i) => (
          <div key={rule} className="flex gap-2 py-1.5 border-b border-ui-border last:border-0">
            <span className="text-xs font-bold text-ui-text-muted w-4">{i + 1}.</span>
            <span className="text-xs text-ui-text">{rule}</span>
          </div>
        ))}
      </div>

      {/* Footer links */}
      <div className="px-2 flex flex-wrap gap-x-2 gap-y-1">
        {["About", "Contact", "How It Works"].map((label) => (
          <Link key={label} to={`/${label.toLowerCase().replace(/ /g, "-")}`}
            className="text-xs text-ui-text-muted hover:underline">
            {label}
          </Link>
        ))}
        <p className="text-xs text-ui-text-muted w-full mt-1">TalukDAO © 2025</p>
      </div>
    </aside>
  );
}

/* ─── Email Login / Register Modal ─────────────────────────── */
function AuthModal({ onClose }) {
  const [tab, setTab] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPass, setShowPass] = useState(false);
  const { connectWallet, isConnectingWallet, authError, clearAuthError } = useWallet();

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearAuthError();
    await connectWallet({ email, password, name, isRegister: tab === "register" });
    // close only if no error — useWallet sets authError on failure
  };

  // Close when auth succeeded (isConnectingWallet went false and no error)
  const { isConnected } = useWallet();
  if (isConnected) { onClose(); return null; }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-palette-darkest/60 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="fixed inset-x-0 top-16 z-50 mx-auto w-full max-w-sm px-4">
        <div className="rounded-card bg-white border border-ui-border shadow-card-hover overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-ui-border">
            {["login", "register"].map((t) => (
              <button
                key={t}
                type="button"
                className={`flex-1 py-3 text-sm font-bold capitalize border-b-2 transition ${
                  tab === t
                    ? "border-primary text-primary"
                    : "border-transparent text-ui-text-muted hover:bg-ui-base-3"
                }`}
                onClick={() => { setTab(t); clearAuthError(); }}
              >
                {t === "login" ? "Log In" : "Sign Up"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-3">
            {/* TalukDAO branding */}
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white font-extrabold text-xs">TD</div>
              <p className="text-sm font-bold text-ui-text">
                {tab === "login" ? "Welcome back to TalukDAO" : "Join TalukDAO"}
              </p>
            </div>

            {/* Name (register only) */}
            {tab === "register" && (
              <div>
                <label className="block text-xs font-bold text-ui-text-muted uppercase tracking-wide mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  className="ui-input"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-ui-text-muted uppercase tracking-wide mb-1">
                Email
              </label>
              <input
                type="email"
                className="ui-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-ui-text-muted uppercase tracking-wide mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  className="ui-input pr-10"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={tab === "login" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ui-text-muted hover:text-ui-text text-xs"
                  onClick={() => setShowPass((v) => !v)}
                  tabIndex={-1}
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Demo hint */}
            {tab === "login" && (
              <p className="text-xs text-ui-text-muted bg-palette-light rounded-card px-3 py-2">
                Demo: <span className="font-semibold text-primary">demo@talukdao.in</span> / <span className="font-semibold">demo</span>
                &nbsp;·&nbsp;Mod: <span className="font-semibold text-primary">admin@talukdao.in</span> / <span className="font-semibold">admin123</span>
              </p>
            )}

            {/* Error */}
            {authError && (
              <p className="text-xs text-red-600 bg-red-50 rounded-card px-3 py-2 font-medium">
                ⚠ {authError}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="btn-primary w-full py-2.5 disabled:opacity-60"
              disabled={isConnectingWallet}
            >
              {isConnectingWallet
                ? (tab === "login" ? "Logging in..." : "Creating account...")
                : (tab === "login" ? "Log In" : "Create Account")}
            </button>

            <p className="text-center text-xs text-ui-text-muted">
              {tab === "login" ? "New to TalukDAO? " : "Already have an account? "}
              <button
                type="button"
                className="text-primary font-semibold hover:underline"
                onClick={() => { setTab(tab === "login" ? "register" : "login"); clearAuthError(); }}
              >
                {tab === "login" ? "Sign up" : "Log in"}
              </button>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}

/* ─── Header ───────────────────────────────────────────── */
function Header({ onMenuToggle }) {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const { isConnected, connectedLabel, disconnectWallet, isConnectingWallet, userRole, userEmail } = useWallet();

  return (
    <>
      <header className="sticky top-0 z-50 bg-ui-dark border-b border-ui-dark-2 shadow-sm">
        <div className="container-width flex h-12 items-center gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0" aria-label="TalukDAO home">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white font-extrabold text-xs leading-none">
              TD
            </div>
            <span className="hidden sm:block text-white font-bold text-base tracking-tight">
              Taluk<span className="text-palette-soft">DAO</span>
            </span>
          </Link>

          {/* Search */}
          <div className={`flex-1 max-w-xl mx-auto relative ${searchFocused ? "ring-1 ring-palette-soft rounded-card" : ""}`}>
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-text-muted pointer-events-none">
              <SearchIcon />
            </span>
            <input
              type="search"
              placeholder="Search TalukDAO"
              className="w-full h-9 pl-10 pr-4 rounded-card bg-ui-dark-2 border border-ui-dark-3 text-white placeholder:text-ui-text-muted text-sm focus:outline-none focus:bg-white focus:text-ui-text focus:border-palette-soft transition"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {isConnected ? (
              <div className="relative">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-card border border-ui-dark-3 px-3 h-9 text-sm font-semibold text-white hover:border-palette-soft transition"
                  onClick={() => setUserMenuOpen((v) => !v)}
                >
                  {/* Avatar initial */}
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white text-xs font-bold">
                    {connectedLabel?.[0]?.toUpperCase() ?? "U"}
                  </span>
                  <span className="hidden sm:block max-w-[120px] truncate">{connectedLabel}</span>
                  <ChevronDown />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-11 w-60 rounded-card bg-white border border-ui-border shadow-card-hover z-50">
                    {/* User info */}
                    <div className="px-3 py-3 border-b border-ui-border">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white font-bold text-sm">
                          {connectedLabel?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-ui-text">{connectedLabel}</p>
                          <p className="text-xs text-ui-text-muted">{userEmail}</p>
                        </div>
                      </div>
                      <span className="mt-2 inline-block flair bg-palette-light text-palette-dark capitalize">
                        {userRole}
                      </span>
                    </div>
                    <Link
                      to="/dashboard"
                      className="block w-full text-left px-3 py-2.5 text-sm text-ui-text hover:bg-ui-base-2 transition"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      View Dashboard
                    </Link>
                    <button
                      className="w-full text-left px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 transition border-t border-ui-border"
                      onClick={() => { disconnectWallet(); setUserMenuOpen(false); }}
                      disabled={isConnectingWallet}
                    >
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn-secondary border-white/40 text-white hover:bg-white/10 hidden sm:flex"
                  onClick={() => setAuthModalOpen(true)}
                  disabled={isConnectingWallet}
                >
                  Log In
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setAuthModalOpen(true)}
                  disabled={isConnectingWallet}
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              className="text-white p-1 rounded-sm hover:bg-ui-dark-2 transition lg:hidden"
              onClick={onMenuToggle}
              aria-label="Toggle menu"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {/* Auth modal — rendered outside header so backdrop covers full screen */}
      {authModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}
    </>
  );
}


/* ─── Main Layout ──────────────────────────────────────── */
export default function Layout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const { latestTransaction } = useDao();

  useEffect(() => {
    if (!latestTransaction) return;
    setToastMessage(`On-chain: ${latestTransaction.action}`);
    const timer = setTimeout(() => setToastMessage(""), 2800);
    return () => clearTimeout(timer);
  }, [latestTransaction?.txHash]);

  return (
    <div className="min-h-screen bg-ui-base">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow">
        Skip to main content
      </a>

      <Header onMenuToggle={() => setMobileMenuOpen((v) => !v)} />

      {/* Mobile slide-down sidebar */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-ui-border shadow-sm z-40">
          <LeftSidebar onClose={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Body: three columns */}
      <div className="container-width py-5">
        <div className="flex gap-6">
          {/* Left sidebar — hidden on mobile */}
          <aside className="hidden lg:block w-60 flex-shrink-0">
            <div className="sticky top-16 bg-white rounded-card border border-ui-border overflow-hidden">
              <LeftSidebar onClose={() => {}} />
            </div>
          </aside>

          {/* Main content */}
          <main id="main-content" className="flex-1 min-w-0">
            {children}
          </main>

          {/* Right sidebar — only on xl */}
          <div className="hidden xl:block w-72 flex-shrink-0">
            <div className="sticky top-16">
              <RightSidebar />
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 rounded-card border border-palette-soft bg-palette-light px-4 py-3 text-sm font-semibold text-primary shadow-card-hover">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
