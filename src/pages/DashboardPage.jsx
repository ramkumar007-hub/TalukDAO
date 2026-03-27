import { Link } from "react-router-dom";
import SectionTitle from "../components/SectionTitle";
import { useDao } from "../context/DaoContext";
import { CHAIN_NAME, explorerTxUrl } from "../utils/blockchain";

const activityFeed = [
  "You voted on 'Rainwater Harvesting Initiative' in Mysuru Taluk.",
  "Your comment received 14 upvotes in 'Smart Street Lighting Upgrade'.",
  "Moderator badge earned in Anekal Taluk community."
];

export default function DashboardPage() {
  const { proposals, votesCast, reputationScore, reputationTier, commentsCount, createdProposals, recentTransactions } = useDao();
  const activeProposals = proposals.filter((item) => item.status !== "Completed").length;

  return (
    <div className="space-y-6">
      <SectionTitle title="User Dashboard" subtitle="Track your communities, proposals, and voting history." />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <p className="text-sm text-slate-500">Joined Communities</p>
          <p className="mt-2 text-3xl font-bold text-primary">5</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Active Proposals</p>
          <p className="mt-2 text-3xl font-bold text-secondary">{activeProposals}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Votes Cast</p>
          <p className="mt-2 text-3xl font-bold text-accent">{votesCast}</p>
        </div>
      </div>
      <Link to="/create-proposal" className="btn-primary">
        Create a Proposal
      </Link>
      <section className="card">
        <div className="mb-4 rounded-xl bg-blue-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Reputation</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{reputationScore} points</p>
          <p className="text-sm font-medium text-slate-700">{reputationTier}</p>
          <p className="mt-1 text-xs text-slate-600">
            Based on proposals ({createdProposals}), comments ({commentsCount}), and votes cast ({votesCast}).
          </p>
        </div>
        <h3 className="text-lg font-semibold text-slate-900">Recent Engagement</h3>
        <ul className="mt-3 space-y-2">
          {activityFeed.map((item) => (
            <li key={item} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h3 className="text-lg font-semibold text-slate-900">On-Chain Activity ({CHAIN_NAME})</h3>
        <p className="mt-1 text-sm text-slate-600">Audit-ready logs for proposal and voting transactions.</p>
        <ul className="mt-3 space-y-2">
          {recentTransactions.length === 0 ? (
            <li className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
              No transactions yet. Start by voting or creating a proposal.
            </li>
          ) : (
            recentTransactions.slice(0, 5).map((tx) => (
              <li key={tx.txHash} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                {tx.action} on <span className="font-medium">{tx.proposalId}</span>{" "}
                <a
                  href={explorerTxUrl(tx.txHash)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  View Explorer
                </a>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
