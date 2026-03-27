import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initialProposals } from "../data/initialData";
import { fetchIndexedDaoState } from "../services/indexerService";
import { addCommentTx, castVoteTx, createProposalTx, updateStatusTx } from "../services/proposalContractService";

const DaoContext = createContext(null);
const DAO_STORAGE_KEY = "talukdao.state.v1";
const TIME_DECAY_LAMBDA = 0.035; // per day, time-decay factor

export function calculateProposalAgeDays(proposal) {
  if (!proposal?.createdAt) {
    return 0;
  }
  const ageMs = Date.now() - proposal.createdAt;
  return Math.max(0, ageMs / (1000 * 60 * 60 * 24));
}

export function calculateDecayedScore(proposal) {
  const age = calculateProposalAgeDays(proposal);
  const raw = Number(proposal?.votes ?? 0);
  return Number((raw * Math.exp(-TIME_DECAY_LAMBDA * age)).toFixed(2));
}

export function DaoProvider({ children }) {
  const [proposals, setProposals] = useState(initialProposals);
  const [votesCast, setVotesCast] = useState(0);
  const [isLoadingProposals, setIsLoadingProposals] = useState(true);
  const [isMutatingProposal, setIsMutatingProposal] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [voteRegistry, setVoteRegistry] = useState({});

  const pushTransaction = (tx, action, proposalId) => {
    setRecentTransactions((prev) => [
      {
        txHash: tx.txHash,
        action,
        proposalId,
        createdAt: new Date().toISOString()
      },
      ...prev
    ].slice(0, 12));
  };

  const addProposal = async ({ title, community, description, durationDays }) => {
    setIsMutatingProposal(true);
    const tx = await createProposalTx({ title, community, description, durationDays });
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    setProposals((prev) => [
      {
        id,
        title,
        status: "Active",
        votes: Math.max(10, Math.round(220 - durationDays * 3)),
        createdAt: Date.now(),
        taluk: community,
        description,
        comments: []
      },
      ...prev
    ]);
    pushTransaction(tx, "CREATE_PROPOSAL", id);
    setIsMutatingProposal(false);
  };

  const canVote = (proposalId, walletAddress) => {
    if (!walletAddress) {
      return false;
    }
    return !Boolean(voteRegistry?.[proposalId]?.[walletAddress.toLowerCase()]);
  };

  const voteOnProposal = async (proposalId, delta, walletAddress) => {
    if (!walletAddress || !canVote(proposalId, walletAddress)) {
      return;
    }
    setIsMutatingProposal(true);
    const tx = await castVoteTx({ proposalId, delta });
    setProposals((prev) =>
      prev.map((proposal) =>
        proposal.id === proposalId ? { ...proposal, votes: Math.max(0, proposal.votes + delta) } : proposal
      )
    );
    setVotesCast((prev) => prev + 1);
    setVoteRegistry((prev) => ({
      ...prev,
      [proposalId]: {
        ...(prev[proposalId] ?? {}),
        [walletAddress.toLowerCase()]: delta > 0 ? "upvote" : "downvote"
      }
    }));
    pushTransaction(tx, delta > 0 ? "UPVOTE" : "DOWNVOTE", proposalId);
    setIsMutatingProposal(false);
  };

  const addComment = async (proposalId, content) => {
    setIsMutatingProposal(true);
    const tx = await addCommentTx({ proposalId, content });
    const newComment = {
      id: `${proposalId}-${Date.now()}`,
      author: "You",
      content,
      replies: []
    };
    setProposals((prev) =>
      prev.map((proposal) =>
        proposal.id === proposalId ? { ...proposal, comments: [...proposal.comments, newComment] } : proposal
      )
    );
    pushTransaction(tx, "ADD_COMMENT", proposalId);
    setIsMutatingProposal(false);
  };

  const updateProposalStatus = async (proposalId, status) => {
    setIsMutatingProposal(true);
    const tx = await updateStatusTx({ proposalId, status });
    setProposals((prev) =>
      prev.map((proposal) => (proposal.id === proposalId ? { ...proposal, status } : proposal))
    );
    pushTransaction(tx, `SET_STATUS_${status.toUpperCase()}`, proposalId);
    setIsMutatingProposal(false);
  };

  const commentsCount = proposals.reduce((total, proposal) => total + proposal.comments.length, 0);
  const createdProposals = proposals.length;
  const reputationScore = createdProposals * 12 + commentsCount * 4 + votesCast * 3;
  const reputationTier =
    reputationScore >= 180 ? "Civic Steward" : reputationScore >= 90 ? "Trusted Contributor" : "Emerging Voice";
  const latestTransaction = recentTransactions[0] ?? null;

  const value = useMemo(
    () => ({
      proposals,
      votesCast,
      isLoadingProposals,
      isMutatingProposal,
      recentTransactions,
      voteRegistry,
      latestTransaction,
      reputationScore,
      reputationTier,
      commentsCount,
      createdProposals,
      addProposal,
      voteOnProposal,
      canVote,
      addComment,
      updateProposalStatus,
      calculateDecayedScore
    }),
    [
      proposals,
      votesCast,
      isLoadingProposals,
      isMutatingProposal,
      recentTransactions,
      voteRegistry,
      latestTransaction,
      reputationScore,
      reputationTier,
      commentsCount,
      createdProposals
    ]
  );

  useEffect(() => {
    let isMounted = true;
    fetchIndexedDaoState(DAO_STORAGE_KEY, {
      proposals: initialProposals,
      votesCast: 0,
      recentTransactions: [],
      voteRegistry: {}
    }).then((state) => {
      if (!isMounted) {
        return;
      }
      setProposals(state.proposals);
      setVotesCast(state.votesCast);
      setRecentTransactions(Array.isArray(state.recentTransactions) ? state.recentTransactions : []);
      setVoteRegistry(state.voteRegistry && typeof state.voteRegistry === "object" ? state.voteRegistry : {});
      setIsLoadingProposals(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (isLoadingProposals) {
      return;
    }
    try {
      window.localStorage.setItem(
        DAO_STORAGE_KEY,
        JSON.stringify({ proposals, votesCast, recentTransactions, voteRegistry })
      );
    } catch {
      // Ignore persistence failures in restricted environments.
    }
  }, [proposals, votesCast, recentTransactions, voteRegistry, isLoadingProposals]);

  return <DaoContext.Provider value={value}>{children}</DaoContext.Provider>;
}

export function useDao() {
  const context = useContext(DaoContext);
  if (!context) {
    throw new Error("useDao must be used within DaoProvider");
  }
  return context;
}
