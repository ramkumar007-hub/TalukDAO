import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDao } from "../context/DaoContext";
import { useWallet } from "../context/WalletContext";
import { CHAIN_NAME, explorerTxUrl } from "../utils/blockchain";

const STATUS_COLORS = {
  Active: "bg-palette-light text-palette-dark",
  Trending: "bg-palette-soft text-accent",
  Completed: "bg-palette-soft/40 text-accent/70",
  Declined: "bg-red-100 text-red-700",
};

function CommentItem({ item, depth = 0 }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className={depth > 0 ? "comment-thread" : ""}>
      <div className="comment-block">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white text-xs font-bold">
            {item.author?.[0]?.toUpperCase() ?? "U"}
          </div>
          <span className="text-xs font-bold text-ui-text">{item.author}</span>
          <span className="text-xs text-ui-text-muted">• {item.createdAt ? new Date(item.createdAt).toLocaleString() : "just now"}</span>
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="text-xs text-ui-text-muted hover:text-secondary ml-auto"
          >
            {collapsed ? "[+]" : "[−]"}
          </button>
        </div>

        {!collapsed && (
          <>
            <p className="text-sm text-ui-text leading-relaxed pl-8">{item.content}</p>

            {/* Per-comment actions */}
            <div className="flex items-center gap-1 mt-1.5 pl-8">
              <button className="vote-btn text-xs">▲</button>
              <span className="text-xs font-bold text-ui-text-muted px-1">—</span>
              <button className="vote-btn text-xs">▼</button>
              <button className="btn-ghost text-xs">💬 Reply</button>
              <button className="btn-ghost text-xs">↗ Share</button>
              <button className="btn-ghost text-xs">🔖 Save</button>
            </div>

            {/* Replies */}
            {item.replies?.length > 0 && (
              <div className="mt-2">
                {item.replies.map((r) => (
                  <CommentItem key={r.id} item={r} depth={depth + 1} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ProposalDetailPage() {
  const { proposalId } = useParams();
  const { proposals, voteOnProposal, addComment, updateProposalStatus, isMutatingProposal, recentTransactions, canVote } = useDao();
  const { canModerate, isConnected, wallet, userName, userEmail } = useWallet();
  const [comment, setComment] = useState("");
  const [commentSort, setCommentSort] = useState("Best");

  const proposal = useMemo(() =>
    proposals.find((p) => p.id === proposalId),
    [proposalId, proposals]
  );

  if (!proposal) {
    return (
      <div className="card p-6">
        <p className="text-ui-text-muted">Proposal not found.</p>
        <Link to="/proposals" className="mt-3 inline-block text-secondary font-semibold hover:underline">
          ← Back to proposals
        </Link>
      </div>
    );
  }

  const submitComment = () => {
    const val = comment.trim();
    if (!val || !isConnected) return;
    addComment(proposal.id, val);
    setComment("");
  };

  const latestTx = recentTransactions.find((tx) => tx.proposalId === proposal.id);
  const netVotes = proposal.votes ?? 0;

  return (
    <div className="space-y-3">
      {/* Back link */}
      <Link to="/proposals" className="btn-ghost inline-flex items-center gap-1 text-xs">
        ← Back to proposals
      </Link>

      {/* Main post card */}
      <article className="post-card flex overflow-hidden">
        {/* Vote column */}
        <div className="vote-col">
          <button
            type="button"
            className="vote-btn"
            onClick={() => voteOnProposal(proposal.id, 1, wallet?.address)}
            disabled={!isConnected || isMutatingProposal || !canVote(proposal.id, wallet?.address)}
            aria-label="Upvote"
          >
            ▲
          </button>
          <span className={`vote-score ${netVotes > 0 ? "text-ui-orange" : ""}`}>
            {netVotes}
          </span>
          <button
            type="button"
            className="vote-btn"
            onClick={() => voteOnProposal(proposal.id, -1, wallet?.address)}
            disabled={!isConnected || isMutatingProposal || !canVote(proposal.id, wallet?.address)}
            aria-label="Downvote"
          >
            ▼
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 px-4 py-3 min-w-0">
          {/* Meta */}
          <div className="flex items-center gap-2 flex-wrap text-xs text-ui-text-muted mb-2">
            <span className="font-semibold text-ui-orange">t/{proposal.taluk?.replace(" ", "") ?? "TalukDAO"}</span>
            <span>• Posted by u/0x{proposal.proposer?.slice(2, 8) ?? "anon"}</span>
            <span className={`flair ml-1 ${STATUS_COLORS[proposal.status] ?? "bg-slate-100 text-slate-600"}`}>
              {proposal.status}
            </span>
          </div>

          <h1 className="text-lg font-bold text-ui-text leading-snug mb-3">{proposal.title}</h1>
          <p className="text-sm text-ui-text leading-relaxed mb-3">{proposal.description}</p>

          <div className="flex items-center gap-2 mb-3">
            <span className="flair bg-palette-light text-palette-dark">💬 {proposal.comments.length} Comments</span>
          </div>

          {/* On-chain tx */}
          {latestTx && (
            <div className="rounded-card border border-palette-soft bg-palette-light/50 px-3 py-2 text-xs text-palette-dark mb-3">
              Latest on-chain: <span className="font-semibold">{latestTx.action}</span> on {CHAIN_NAME}.{" "}
              <a href={explorerTxUrl(latestTx.txHash)} target="_blank" rel="noreferrer" className="underline font-semibold">
                View tx ↗
              </a>
            </div>
          )}

          {/* Moderator controls */}
          {canModerate ? (
            <div className="rounded-card border border-palette-soft/60 bg-palette-light/30 p-3 mb-3">
              <p className="text-xs font-bold text-primary mb-2">🛡 Moderator Controls</p>
              <div className="flex flex-wrap gap-2">
                {["Active", "Trending", "Completed"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`flair border cursor-pointer ${proposal.status === status ? "bg-ui-orange text-white border-primary" : "bg-white text-ui-text border-ui-border hover:bg-ui-base-2"}`}
                    onClick={() => updateProposalStatus(proposal.id, status)}
                    disabled={isMutatingProposal}
                  >
                    Set {status}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Action row */}
          <div className="flex items-center gap-1 flex-wrap border-t border-ui-border pt-2">
            <button type="button" className="btn-ghost">💬 {proposal.comments.length} Comments</button>
            <button type="button" className="btn-ghost">↗ Share</button>
            <button type="button" className="btn-ghost">🔖 Save</button>
          </div>
        </div>
      </article>

      {/* Comment box */}
      <div className="card p-4">
        <p className="text-xs text-ui-text-muted mb-2">
          Comment as <span className="font-bold text-ui-text">{isConnected ? (userName || userEmail || "You") : "guest"}</span>
        </p>
        <textarea
          rows={4}
          className="ui-input resize-none mb-2"
          placeholder={isConnected ? "What are your thoughts?" : "Log in to comment"}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={!isConnected}
        />
        <div className="flex items-center justify-between">
          <div className="flex gap-1 text-ui-text-muted text-sm">
            <button className="hover:text-ui-text p-1" title="Bold">𝐁</button>
            <button className="hover:text-ui-text p-1" title="Italic">𝐼</button>
            <button className="hover:text-ui-text p-1" title="Link">🔗</button>
          </div>
          <button
            type="button"
            className="btn-primary text-xs py-1.5 px-4"
            onClick={submitComment}
            disabled={!isConnected || isMutatingProposal}
          >
            {isConnected ? "Comment" : "Log in to comment"}
          </button>
        </div>
      </div>

      {/* Comments section */}
      <div className="card p-4">
        <div className="flex items-center gap-3 mb-4 border-b border-ui-border pb-3">
          <h2 className="text-sm font-bold text-ui-text">Comments ({proposal.comments.length})</h2>
          <div className="flex gap-1">
            {["Best", "Top", "New", "Old"].map((s) => (
              <button
                key={s}
                className={`pill-tab text-xs py-1 ${commentSort === s ? "active" : ""}`}
                onClick={() => setCommentSort(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {proposal.comments.length === 0 ? (
          <p className="text-sm text-ui-text-muted text-center py-4">
            No comments yet. Be the first to share your thoughts!
          </p>
        ) : (
          <div className="space-y-2">
            {proposal.comments.map((c) => (
              <CommentItem key={c.id} item={c} depth={0} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
