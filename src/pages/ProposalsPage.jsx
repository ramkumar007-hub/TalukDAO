import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDao } from "../context/DaoContext";
import { useWallet } from "../context/WalletContext";

const STATUS_COLORS = {
  Active: "bg-palette-light text-palette-dark",
  Trending: "bg-palette-soft text-accent",
  Completed: "bg-palette-soft/40 text-accent/70",
  Declined: "bg-red-100 text-red-700",
};

function ProposalCard({ item, onVote, isMutating, canVote, wallet }) {
  const netVotes = item.votes ?? 0;
  const voted = !canVote(item.id, wallet?.address);

  return (
    <article className="post-card flex overflow-hidden">
      {/* Vote column */}
      <div className="vote-col">
        <button
          type="button"
          className={`vote-btn ${voted ? "active-up" : ""}`}
          onClick={() => onVote(item.id, 1, wallet?.address)}
          disabled={isMutating || !canVote(item.id, wallet?.address)}
          aria-label="Upvote"
        >
          ▲
        </button>
        <span className={`vote-score ${netVotes > 0 ? "text-ui-orange" : netVotes < 0 ? "text-ui-downvote" : ""}`}>
          {netVotes > 999 ? `${(netVotes / 1000).toFixed(1)}k` : netVotes}
        </span>
        <button
          type="button"
          className="vote-btn"
          onClick={() => onVote(item.id, -1, wallet?.address)}
          disabled={isMutating || !canVote(item.id, wallet?.address)}
          aria-label="Downvote"
        >
          ▼
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 px-3 py-2 min-w-0">
        {/* Meta row */}
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-xs text-ui-text-muted">
            <span className="font-semibold text-ui-orange">t/{item.taluk?.replace(" ", "") ?? "TalukDAO"}</span>
            {" "}• Posted by u/0x{item.proposer?.slice(2, 8) ?? "anon"}
          </span>
          <span className={`flair ${STATUS_COLORS[item.status] ?? "bg-slate-100 text-slate-600"}`}>
            {item.status}
          </span>
        </div>

        {/* Title */}
        <Link to={`/proposals/${item.id}`} className="block text-sm font-semibold text-ui-text hover:text-secondary leading-snug">
          {item.title}
        </Link>

        {/* Taluk tag — score display removed; decay sorting is backend-owned */}
        <span className="flair bg-palette-soft text-palette-dark">{item.taluk}</span>

        {/* Action row */}
        <div className="mt-2 flex items-center gap-1 flex-wrap">
          <Link to={`/proposals/${item.id}`} className="btn-ghost">
            💬 {item.comments.length} Comments
          </Link>
          <button type="button" className="btn-ghost">↗ Share</button>
          <button type="button" className="btn-ghost">🔖 Save</button>
          <button type="button" className="btn-ghost">• • • More</button>
        </div>
      </div>
    </article>
  );
}

export default function ProposalsPage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Most discussed"); // Default to Most discussed
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const { proposals, voteOnProposal, isLoadingProposals, isMutatingProposal, canVote } = useDao();
  const { wallet } = useWallet();

  // Proposals arrive pre-sorted by time-decay from the backend (DaoContext).
  // Frontend only applies optional secondary sort (Most discussed) and search/filter.
  const filteredProposals = useMemo(() => {
    const byStatus = statusFilter === "All" ? proposals : proposals.filter((p) => p.status === statusFilter);
    const byQuery = byStatus.filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase()));
    if (sortBy === "Most discussed") {
      return [...byQuery].sort((a, b) => b.comments.length - a.comments.length);
    }
    return byQuery; // default: backend decay order preserved
  }, [proposals, query, sortBy, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProposals.length / pageSize));
  const displayed = filteredProposals.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <div className="space-y-3">
      {/* Page header */}
      <div className="card p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">📋</span>
          <div>
            <h1 className="text-base font-extrabold text-ui-text">Proposals</h1>
            <p className="text-xs text-ui-text-muted">Browse active, trending & completed proposals</p>
          </div>
        </div>
        <Link to="/create-proposal" className="btn-primary flex-shrink-0">+ Create</Link>
      </div>

      {/* Sort/Filter bar */}
      <div className="card p-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-text-muted text-sm">🔍</span>
          <input
            className="ui-input pl-9"
            placeholder="Search proposals..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            aria-label="Search proposals"
          />
        </div>
        {/* Only secondary sort is exposed to the user — decay order comes from backend */}
        <div className="flex gap-1 flex-wrap">
          {["All", "Active", "Trending", "Completed"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`pill-tab ${statusFilter === s ? "active" : ""}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Sort row — "Best" is the backend decay order; the only frontend toggle is Most discussed */}
      <div className="flex items-center gap-1 px-1">
        <span className="text-xs font-bold text-ui-text-muted uppercase tracking-wide mr-1">Sort:</span>
        <button
          type="button"
          className={`btn-ghost ${sortBy !== "Most discussed" ? "text-primary bg-ui-base-2" : ""}`}
          onClick={() => setSortBy("Best")}
        >
          🔥 Best
        </button>
        <button
          type="button"
          className={`btn-ghost ${sortBy === "Most discussed" ? "text-primary bg-ui-base-2" : ""}`}
          onClick={() => setSortBy("Most discussed")}
        >
          💬 Most discussed
        </button>
      </div>

      {/* Feed */}
      {isLoadingProposals && (
        <div className="card p-4 text-sm text-ui-text-muted">Loading proposals from chain...</div>
      )}

      <div className="space-y-2">
        {displayed.map((item) => (
          <ProposalCard
            key={item.id}
            item={item}
            onVote={voteOnProposal}
            isMutating={isMutatingProposal}
            canVote={canVote}
            wallet={wallet}
          />
        ))}
        {!isLoadingProposals && displayed.length === 0 && (
          <div className="card p-6 text-center text-ui-text-muted text-sm">No proposals match your filters.</div>
        )}
      </div>

      {/* Pagination */}
      <div className="card flex items-center justify-between p-3">
        <span className="text-xs text-ui-text-muted">Page {page} of {totalPages}</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-secondary text-xs py-1 px-3"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            ‹ Prev
          </button>
          <button
            type="button"
            className="btn-secondary text-xs py-1 px-3"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next ›
          </button>
        </div>
      </div>
    </div>
  );
}
