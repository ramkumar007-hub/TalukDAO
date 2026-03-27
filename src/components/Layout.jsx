import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { useDao } from "../context/DaoContext";

const navItems = [
  ["How It Works", "/how-it-works"],
  ["Communities", "/communities"],
  ["Proposals", "/proposals"],
  ["Create Proposal", "/create-proposal"],
  ["Analytics", "/analytics"],
  ["About", "/about"],
  ["Contact", "/contact"]
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="TalukDAO home">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
        <span className="text-sm font-bold">TD</span>
      </div>
      <div>
        <p className="text-lg font-extrabold text-slate-900">TalukDAO</p>
        <p className="text-xs text-slate-500">Decentralized Governance</p>
      </div>
    </Link>
  );
}

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const { isConnected, connectedLabel, connectWallet, disconnectWallet, isConnectingWallet, userRole } =
    useWallet();
  const { latestTransaction } = useDao();

  useEffect(() => {
    if (!latestTransaction) {
      return;
    }
    setToastMessage(`On-chain update: ${latestTransaction.action}`);
    const timer = setTimeout(() => setToastMessage(""), 2800);
    return () => clearTimeout(timer);
  }, [latestTransaction?.txHash]);

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow">
        Skip to main content
      </a>
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <nav className="container-width flex h-20 items-center justify-between gap-4">
          <Logo />
          <div className="hidden items-center gap-5 lg:flex">
            {navItems.map(([label, to]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `text-sm font-medium transition hover:text-primary ${
                    isActive ? "text-primary" : "text-slate-700"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn-primary text-sm"
              onClick={() => setWalletMenuOpen((value) => !value)}
              aria-live="polite"
              aria-expanded={walletMenuOpen}
              disabled={isConnectingWallet}
            >
              {isConnectingWallet ? "Connecting..." : connectedLabel}
            </button>
            <button
              type="button"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 lg:hidden"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation menu"
            >
              Menu
            </button>
          </div>
        </nav>
        {walletMenuOpen ? (
          <div className="container-width pb-3">
            <div className="ml-auto w-full rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:w-80">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Wallet Providers</p>
              <p className="mt-1 text-xs text-slate-600">Current role: {userRole}</p>
              <div className="mt-2 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                  onClick={() => {
                    connectWallet("MetaMask");
                    setWalletMenuOpen(false);
                  }}
                  disabled={isConnectingWallet}
                >
                  Connect with MetaMask
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                  onClick={() => {
                    connectWallet("WalletConnect");
                    setWalletMenuOpen(false);
                  }}
                  disabled={isConnectingWallet}
                >
                  Connect with WalletConnect
                </button>
                {isConnected ? (
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                    onClick={() => {
                      disconnectWallet();
                      setWalletMenuOpen(false);
                    }}
                    disabled={isConnectingWallet}
                  >
                    Disconnect Wallet
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
        {menuOpen ? (
          <div className="container-width border-t border-slate-200 py-3 lg:hidden">
            <div className="flex flex-col gap-2">
              {navItems.map(([label, to]) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-blue-50 text-primary" : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
              <Link
                to="/dashboard"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="container-width py-10">{children}</main>

      {toastMessage ? (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-medium text-primary shadow-md">
          {toastMessage}
        </div>
      ) : null}

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="container-width py-8 text-sm text-slate-600">
          <p>Open-source civic-tech DAO platform for transparent local governance.</p>
        </div>
      </footer>
    </div>
  );
}
