import { useMemo } from "react";
import { useDao } from "../context/DaoContext";
import { useWallet } from "../context/WalletContext";
import { Link, Navigate } from "react-router-dom";

export default function AdminDashboard() {
  const { proposals, updateProposalStatus, isMutatingProposal } = useDao();
  const { canModerate } = useWallet();

  // Redirect if NOT moderator
  if (!canModerate) {
    return <Navigate to="/" replace />;
  }

  // Logic: Group by taluk, take top 2 Active from each
  // Since context already sorts by decay score, we just take the first 2 of each group.
  const modQueueByTaluk = useMemo(() => {
    const active = proposals.filter((p) => p.status === "Active");
    const grouped = {};
    
    active.forEach(p => {
      if (!grouped[p.taluk]) grouped[p.taluk] = [];
      if (grouped[p.taluk].length < 2) grouped[p.taluk].push(p);
    });
    
    return grouped;
  }, [proposals]);

  const totalInQueue = Object.values(modQueueByTaluk).flat().length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-ui-text">Moderator Queue</h1>
          <p className="text-sm text-ui-text-muted">Reviewing top 2 reports per community</p>
        </div>
        <div className="bg-ui-dark text-white px-3 py-1.5 rounded-card text-sm font-bold flex items-center gap-2 w-fit">
          <span className="w-2 h-2 rounded-full bg-ui-base-2 animate-pulse" />
          {totalInQueue} Reports Pending
        </div>
      </div>

      {totalInQueue === 0 ? (
        <div className="card p-12 text-center space-y-4">
          <div className="text-5xl mx-auto w-16 h-16 bg-ui-base-2 rounded-full flex items-center justify-center">🛡️</div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-ui-text">All caught up!</h3>
            <p className="text-sm text-ui-text-muted">There are no reports requiring immediate action from your communities.</p>
          </div>
          <Link to="/proposals" className="btn-secondary inline-flex">
            Browse All Proposals
          </Link>
        </div>
      ) : (
        <div className="space-y-10">
          {Object.entries(modQueueByTaluk).map(([taluk, items]) => (
            <section key={taluk} className="space-y-4">
              <div className="flex items-center gap-3">
                <h2 className="text-xs font-extrabold uppercase tracking-widest text-ui-text-muted">{taluk}</h2>
                <div className="flex-1 h-px bg-ui-border opacity-50" />
              </div>
              
              <div className="grid gap-3">
                {items.map((item) => (
                  <div key={item.id} className="post-card flex flex-col md:flex-row gap-4 p-4 items-start md:items-center">
                    {/* Rank/Score Badge */}
                    <div className="flex items-center justify-center w-12 h-12 rounded-card bg-ui-base-3 border border-ui-border flex-shrink-0">
                      <div className="text-center">
                        <p className="text-xs font-bold text-ui-dark leading-none">{item.votes}</p>
                        <p className="text-[9px] uppercase text-ui-text-muted font-bold mt-0.5">Votes</p>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Link to={`/proposals/${item.id}`} className="text-base font-bold text-ui-text hover:text-ui-dark transition-colors truncate">
                          {item.title}
                        </Link>
                      </div>
                      <p className="text-sm text-ui-text-muted line-clamp-1">
                         {item.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                      <button
                        onClick={() => updateProposalStatus(item.id, "Active")} // Re-process as Active is default, using "Trending" or "Completed" for actual stages
                        className="hidden" // Just a placeholder if we needed a "De-trend" action
                      />
                      
                      <button
                        onClick={() => updateProposalStatus(item.id, "Completed")}
                        disabled={isMutatingProposal}
                        className="flex-1 md:flex-none h-10 px-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all shadow-sm active:scale-95 disabled:opacity-50"
                      >
                        Approve
                      </button>
                      
                      <button
                        onClick={() => updateProposalStatus(item.id, "Declined")}
                        disabled={isMutatingProposal}
                        className="flex-1 md:flex-none h-10 px-6 rounded-full border border-red-200 text-red-600 font-bold text-sm hover:bg-red-50 transition-all active:scale-95 disabled:opacity-50"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
