import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SectionTitle from "../components/SectionTitle";
import { useDao } from "../context/DaoContext";
import { useWallet } from "../context/WalletContext";
import { CHAIN_NAME, explorerTxUrl } from "../utils/blockchain";

export default function ProposalDetailPage() {
  const { proposalId } = useParams();
  const {
    proposals,
    voteOnProposal,
    addComment,
    updateProposalStatus,
    isMutatingProposal,
    recentTransactions,
    canVote,
    calculateDecayedScore
  } =
    useDao();
  const { canModerate, isConnected, wallet } = useWallet();
  const [comment, setComment] = useState("");

  const proposal = useMemo(
    () => proposals.find((item) => item.id === proposalId),
    [proposalId, proposals]
  );

  if (!proposal) {
    return (
      <div className="card">
        <p className="text-slate-700">Proposal not found.</p>
        <Link to="/proposals" className="mt-3 inline-block text-primary font-semibold">
          Back to proposals
        </Link>
      </div>
    );
  }

  const submitComment = () => {
    const cleanValue = comment.trim();
    if (!cleanValue || !isConnected) {
      return;
    }
    addComment(proposal.id, cleanValue);
    setComment("");
  };

  const latestProposalTx = recentTransactions.find((tx) => tx.proposalId === proposal.id);

  return (
    <div className="space-y-6">
      <SectionTitle title={proposal.title} subtitle={`${proposal.taluk} • ${proposal.status}`} />
      <article className="card space-y-4">
        <p className="text-slate-700">{proposal.description}</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-primary">
            Time-decay score: {calculateDecayedScore(proposal)}
          </span>
          <button
            type="button"
            className="btn-secondary !px-3 !py-2 text-sm"
            onClick={() => voteOnProposal(proposal.id, 1, wallet?.address)}
            disabled={!isConnected || isMutatingProposal || !canVote(proposal.id, wallet?.address)}
          >
            Upvote
          </button>
          <button
            type="button"
            className="btn-secondary !px-3 !py-2 text-sm"
            onClick={() => voteOnProposal(proposal.id, -1, wallet?.address)}
            disabled={!isConnected || isMutatingProposal || !canVote(proposal.id, wallet?.address)}
          >
            Downvote
          </button>
        </div>
        {canModerate ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-800">Moderator Controls</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {["Active", "Trending", "Completed"].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${
                    proposal.status === status
                      ? "bg-primary text-white"
                      : "bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                  onClick={() => updateProposalStatus(proposal.id, status)}
                  disabled={isMutatingProposal}
                >
                  Set {status}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            Moderator controls require a moderator wallet connection.
          </div>
        )}
        {latestProposalTx ? (
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-slate-700">
            Latest on-chain action: <span className="font-semibold">{latestProposalTx.action}</span> on {CHAIN_NAME}.{" "}
            <a
              href={explorerTxUrl(latestProposalTx.txHash)}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              View transaction
            </a>
          </div>
        ) : null}
      </article>

      <section className="card">
        <h3 className="text-lg font-semibold text-slate-900">Threaded Discussion</h3>
        <div className="mt-4 space-y-4">
          {proposal.comments.length === 0 ? (
            <p className="text-sm text-slate-600">No comments yet. Start the discussion.</p>
          ) : (
            proposal.comments.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-semibold text-slate-800">{item.author}</p>
                <p className="mt-1 text-sm text-slate-700">{item.content}</p>
                {item.replies.length > 0 ? (
                  <div className="mt-3 space-y-2 border-l-2 border-slate-200 pl-3">
                    {item.replies.map((reply) => (
                      <div key={reply.id}>
                        <p className="text-xs font-semibold text-slate-700">{reply.author}</p>
                        <p className="text-sm text-slate-600">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium">Add comment</label>
          <textarea
            rows="3"
            className="w-full rounded-xl border border-slate-300 px-4 py-3"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
          <button
            type="button"
            className="btn-primary mt-3"
            onClick={submitComment}
            disabled={!isConnected || isMutatingProposal}
          >
            {isConnected ? "Post Comment" : "Connect wallet to comment"}
          </button>
        </div>
      </section>
    </div>
  );
}
