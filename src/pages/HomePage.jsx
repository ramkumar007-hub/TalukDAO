import { Link } from "react-router-dom";

const features = [
  { icon: "🏛️", title: "Taluk-Based Communities", desc: "Each taluk operates as its own DAO, enabling hyperlocal decision-making." },
  { icon: "⏱️", title: "Time-Decay Voting", desc: "Votes gradually decrease in influence over time, so current priorities rise." },
  { icon: "⛓️", title: "Blockchain Transparency", desc: "Every vote and proposal is recorded on-chain for public verification." },
  { icon: "💬", title: "ui-Style Discussions", desc: "Engage in familiar threaded discussions before casting your vote." },
];

const trendingCommunities = [
  { name: "Walajabad Taluk", members: 2145, proposals: 11, color: "bg-palette-dark" },
  { name: "Sriperumbudur Taluk", members: 1824, proposals: 9, color: "bg-palette-mid" },
  { name: "Kundrathur Taluk", members: 1330, proposals: 6, color: "bg-accent" },
];

function PostPreviewCard({ rank, title, votes, comments, tag, taluk }) {
  return (
    <article className="post-card flex">
      <div className="vote-col">
        <button className="vote-btn">▲</button>
        <span className="vote-score">{votes}</span>
        <button className="vote-btn">▼</button>
      </div>
      <div className="flex-1 px-3 py-2">
        <div className="flex items-center gap-2 mb-1">
          <span className="flair bg-palette-light text-palette-dark">#{rank} Hot</span>
          <span className="flair bg-palette-soft text-palette-dark">{tag}</span>
        </div>
        <h3 className="text-sm font-semibold text-ui-text leading-snug">{title}</h3>
        <div className="mt-1 flex items-center gap-3 text-xs text-ui-text-muted">
          <span>t/{taluk.replace(" ", "")}</span>
          <span>💬 {comments} comments</span>
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-4">
      {/* Hero banner — community community style */}
      <div className="rounded-card overflow-hidden border border-ui-border">
        <div className="h-20 bg-gradient-to-r from-palette-darkest via-palette-dark to-palette-mid" />
        <div className="bg-white px-4 pb-4">
          <div className="flex items-end gap-4 -mt-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white text-2xl font-extrabold border-4 border-white shadow">
              TD
            </div>
            <div className="mb-1">
              <h1 className="text-xl font-extrabold text-ui-text leading-tight">TalukDAO</h1>
              <p className="text-xs text-ui-text-muted">r/TalukDAO • 6,264 members • Decentralized Governance</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-ui-text">
            Participate in transparent, on-chain governance within your taluk. Propose, discuss, and vote — all powered by blockchain.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/create-proposal" className="btn-primary">Create Proposal</Link>
            <Link to="/communities" className="btn-join !bg-transparent border-primary text-primary">Join Community</Link>
            <Link to="/how-it-works" className="btn-ghost">Learn more</Link>
          </div>
        </div>
      </div>

      {/* Feed sort bar */}
      <div className="card flex items-center gap-2 py-2 px-3">
        <span className="font-bold text-sm text-ui-text-muted">View:</span>
        {[["🔥", "Hot"], ["📈", "Top"], ["🆕", "New"]].map(([icon, label]) => (
          <button key={label} className={`btn-ghost ${label === "Hot" ? "text-primary font-bold" : ""}`}>
            {icon} {label}
          </button>
        ))}
      </div>

      {/* Trending post previews */}
      <div className="space-y-2">
        <PostPreviewCard rank={1} title="Road repair needed on NH-275 bypass — Walajabad Taluk" votes={342} comments={47} tag="Infrastructure" taluk="Walajabad Taluk" />
        <PostPreviewCard rank={2} title="Open public park in Ward 12 — proposal for vote" votes={218} comments={31} tag="Community" taluk="Sriperumbudur Taluk" />
        <PostPreviewCard rank={3} title="Water supply disruption — Kundrathur taluk report" votes={195} comments={23} tag="Utilities" taluk="Kundrathur Taluk" />
      </div>

      <Link to="/proposals" className="block text-center py-2 text-xs text-palette-dark font-bold hover:underline card">
        View all proposals →
      </Link>

      {/* How it works pills */}
      <div className="card p-4">
        <p className="text-xs font-bold uppercase tracking-widest text-ui-text-muted mb-3">How TalukDAO Works</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {features.map((f) => (
            <div key={f.title} className="flex gap-3 p-2 rounded-card hover:bg-ui-base-3 transition">
              <span className="text-2xl">{f.icon}</span>
              <div>
                <p className="text-sm font-semibold text-ui-text">{f.title}</p>
                <p className="text-xs text-ui-text-muted">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trending communities */}
      <div className="card p-4">
        <p className="text-xs font-bold uppercase tracking-widest text-ui-text-muted mb-3">Trending Communities</p>
        {trendingCommunities.map((c, i) => (
          <div key={c.name} className="flex items-center gap-3 py-2 border-b border-ui-border last:border-0">
            <span className="text-sm font-bold text-ui-text-muted w-4">{i + 1}</span>
            <div className={`w-7 h-7 rounded-full ${c.color} flex items-center justify-center text-white text-xs font-bold opacity-90`}>{c.name[0]}</div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-ui-text">t/{c.name.replace(" ", "")}</p>
              <p className="text-xs text-ui-text-muted">{c.members.toLocaleString()} members</p>
            </div>
            <Link to="/communities" className="btn-join flex-shrink-0">Join</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
