import SectionTitle from "../components/SectionTitle";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDao } from "../context/DaoContext";
import { useWallet } from "../context/WalletContext";

export default function ProposalsPage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Top score");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 2;
  const { proposals, voteOnProposal, isLoadingProposals, isMutatingProposal, canVote, calculateDecayedScore } = useDao();
  const { wallet } = useWallet();

  const filteredProposals = useMemo(() => {
    const byStatus = statusFilter === "All" ? proposals : proposals.filter((proposal) => proposal.status === statusFilter);
    const byQuery = byStatus.filter((proposal) =>
      proposal.title.toLowerCase().includes(query.trim().toLowerCase())
    );
    const enriched = byQuery.map((proposal) => ({
      ...proposal,
      timeDecay: calculateDecayedScore(proposal)
    }));

    const sorted = [...enriched];
    if (sortBy === "Most discussed") {
      sorted.sort((a, b) => b.comments.length - a.comments.length);
    } else {
      sorted.sort((a, b) => b.timeDecay - a.timeDecay);
    }
    return sorted;
  }, [proposals, query, sortBy, statusFilter, calculateDecayedScore]);

  const totalPages = Math.max(1, Math.ceil(filteredProposals.length / pageSize));
  const displayedProposals = filteredProposals.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  return (
    <div className="space-y-6">
      <SectionTitle title="Proposals" subtitle="Browse active, trending, and completed proposals." />
      <div className="flex justify-end">
        <Link to="/create-proposal" className="btn-primary !px-4 !py-2 text-sm">
          Create a Proposal
        </Link>
      </div>
      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          className="w-full rounded-xl border border-slate-300 px-4 py-2 sm:max-w-sm"
          placeholder="Search proposals..."
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          aria-label="Search proposals"
        />
        <div className="flex flex-wrap gap-2">
          {["All", "Active", "Trending", "Completed"].map((status) => (
            <button
              type="button"
              key={status}
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                statusFilter === status
                  ? "bg-primary text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <select
          className="rounded-xl border border-slate-300 px-4 py-2"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
          aria-label="Sort proposals"
        >
          <option>Top score</option>
          <option>Most discussed</option>
        </select>
      </div>
      <div className="grid gap-4">
        {isLoadingProposals ? (
          <article className="card">
            <p className="text-slate-600">Loading proposals from decentralized index...</p>
          </article>
        ) : null}
        {displayedProposals.map((item) => (
          <article key={item.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <span className="rounded-full bg-secondary/15 px-3 py-1 text-xs font-semibold text-green-700">
                {item.status}
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Reddit-style discussion, upvote/downvote signals, and on-chain record links.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <p className="text-sm font-medium text-primary">Time-decay score: {item.timeDecay}</p>
              <p className="text-sm text-slate-600">{item.comments.length} comments</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-secondary !px-3 !py-2 text-sm"
                onClick={() => voteOnProposal(item.id, 1, wallet?.address)}
                disabled={isMutatingProposal || !canVote(item.id, wallet?.address)}
              >
                Upvote
              </button>
              <button
                type="button"
                className="btn-secondary !px-3 !py-2 text-sm"
                onClick={() => voteOnProposal(item.id, -1, wallet?.address)}
                disabled={isMutatingProposal || !canVote(item.id, wallet?.address)}
              >
                Downvote
              </button>
              <Link to={`/proposals/${item.id}`} className="btn-primary !px-3 !py-2 text-sm">
                Open Discussion
              </Link>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">Discussion highlights</p>
              <p className="mt-2 text-sm text-slate-600">"{item.description}"</p>
            </div>
          </article>
        ))}
        {!isLoadingProposals && displayedProposals.length === 0 ? (
          <article className="card">
            <p className="text-slate-600">No proposals match your filters.</p>
          </article>
        ) : null}
      </div>
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
        <p className="text-sm text-slate-600">
          Page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-secondary !px-3 !py-2 text-sm"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page === 1}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn-secondary !px-3 !py-2 text-sm"
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
