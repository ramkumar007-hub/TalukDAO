import { Link } from "react-router-dom";
import { useDao } from "../context/DaoContext";
import { CHAIN_NAME, explorerTxUrl } from "../utils/blockchain";

const ACTIVITY_FEED = [
  { icon: "▲", text: "Voted on 'Rainwater Harvesting Initiative' in Sriperumbudur Taluk", time: "2h ago" },
  { icon: "💬", text: "Your comment got 14 upvotes on 'Smart Street Lighting' proposal", time: "5h ago" },
  { icon: "🛡️", text: "Moderator badge earned in Walajabad Taluk community", time: "1d ago" },
];

const TIER_COLORS = {
  "Civic Champion": "text-palette-dark bg-palette-light border-palette-soft",
  "Active Voter": "text-primary bg-palette-light border-palette-soft",
  "New Member": "text-accent bg-palette-light border-palette-soft",
  "Civic Steward": "text-palette-dark bg-palette-light border-palette-soft",
  "Trusted Contributor": "text-primary bg-palette-light border-palette-soft",
  "Emerging Voice": "text-accent bg-palette-light border-palette-soft",
};

export default function DashboardPage() {
  const { proposals, votesCast, reputationScore, reputationTier, commentsCount, createdProposals, recentTransactions } = useDao();
  const activeProposals = proposals.filter((p) => p.status !== "Completed").length;

  const tierClass = TIER_COLORS[reputationTier] ?? "text-slate-600 bg-slate-100 border-slate-200";

  return (
    <div className="space-y-4">
      {/* User profile card — ui-style */}
      <div className="card p-0 overflow-hidden">
        {/* Banner */}
        <div className="h-16 bg-gradient-to-r from-palette-darkest via-palette-dark to-palette-mid" />
        <div className="px-4 pb-4">
          <div className="flex items-end gap-4 -mt-8 mb-3">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white text-2xl font-extrabold border-4 border-white shadow">
              👤
            </div>
            <div className="mb-1">
              <h1 className="text-lg font-extrabold text-ui-text">u/CivicVoter</h1>
              <span className={`flair border ${tierClass}`}>{reputationTier}</span>
            </div>
          </div>

          {/* Karma stats */}
          <div className="grid grid-cols-3 gap-3 text-center mb-4">
            <div className="rounded-card bg-ui-base-3 p-3">
              <p className="text-xl font-extrabold text-ui-orange">{reputationScore}</p>
              <p className="text-xs text-ui-text-muted mt-0.5">Civic Karma</p>
            </div>
            <div className="rounded-card bg-ui-base-3 p-3">
              <p className="text-xl font-extrabold text-palette-mid">{votesCast}</p>
              <p className="text-xs text-ui-text-muted mt-0.5">Votes Cast</p>
            </div>
            <div className="rounded-card bg-ui-base-3 p-3">
              <p className="text-xl font-extrabold text-accent">{commentsCount}</p>
              <p className="text-xs text-ui-text-muted mt-0.5">Comments</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/create-proposal" className="btn-primary">+ Create Proposal</Link>
            <Link to="/proposals" className="btn-secondary">Browse Proposals</Link>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Communities", value: 5, icon: "🏘️", color: "text-purple-600" },
          { label: "Active Proposals", value: activeProposals, icon: "📋", color: "text-secondary" },
          { label: "My Proposals", value: createdProposals, icon: "✍️", color: "text-ui-orange" },
          { label: "On-Chain Txs", value: recentTransactions.length, icon: "⛓️", color: "text-amber-600" },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="card p-3 text-center">
            <span className="text-xl">{icon}</span>
            <p className={`mt-1 text-2xl font-extrabold ${color}`}>{value}</p>
            <p className="text-xs text-ui-text-muted">{label}</p>
          </div>
        ))}
      </div>

      {/* Reputation card */}
      <div className="card p-4">
        <p className="text-xs font-bold uppercase tracking-widest text-ui-text-muted mb-2">Reputation Breakdown</p>
        <div className="flex items-center gap-3 mb-3">
          <div className={`rounded-full border px-3 py-1 text-sm font-bold ${tierClass}`}>{reputationTier}</div>
          <span className="text-sm text-ui-text-muted">— {reputationScore} total karma points</span>
        </div>
        <div className="space-y-2">
          {[
            { label: "Proposals created", value: createdProposals, emoji: "✍️" },
            { label: "Comments posted", value: commentsCount, emoji: "💬" },
            { label: "Votes cast", value: votesCast, emoji: "▲" },
          ].map(({ label, value, emoji }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-sm">{emoji}</span>
              <span className="text-sm text-ui-text flex-1">{label}</span>
              <span className="text-sm font-bold text-ui-text">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent engagement feed */}
      <div className="card p-4">
        <h2 className="text-sm font-bold text-ui-text mb-3">Recent Activity</h2>
        <div className="space-y-2">
          {ACTIVITY_FEED.map((item) => (
            <div key={item.text} className="flex items-start gap-3 py-2 border-b border-ui-border last:border-0">
              <span className="text-primary font-bold text-sm">{item.icon}</span>
              <span className="text-sm text-ui-text flex-1 leading-snug">{item.text}</span>
              <span className="text-xs text-ui-text-muted whitespace-nowrap">{item.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* On-chain transactions */}
      <div className="card p-4">
        <h2 className="text-sm font-bold text-ui-text mb-1">On-Chain Activity</h2>
        <p className="text-xs text-ui-text-muted mb-3">Audit-ready logs on {CHAIN_NAME}</p>
        <div className="space-y-2">
          {recentTransactions.length === 0 ? (
            <p className="text-sm text-ui-text-muted text-center py-3">
              No transactions yet. Start by creating or voting on a proposal.
            </p>
          ) : (
            recentTransactions.slice(0, 5).map((tx) => (
              <div key={tx.txHash} className="flex items-center gap-3 py-2 border-b border-ui-border last:border-0">
                <span className="text-xs font-bold text-palette-dark bg-palette-soft rounded-card px-2 py-0.5">⛓ TX</span>
                <span className="text-xs text-ui-text flex-1 truncate">{tx.action} on {tx.proposalId}</span>
                <a
                  href={explorerTxUrl(tx.txHash)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-secondary font-semibold hover:underline flex-shrink-0"
                >
                  View ↗
                </a>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
