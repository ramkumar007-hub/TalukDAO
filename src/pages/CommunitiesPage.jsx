import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const communities = [
  { name: "Sriperumbudur Taluk", district: "Kanchipuram", members: 1824, activeProposals: 9, color: "bg-palette-mid", desc: "Governance and civic debates for Sriperumbudur taluk citizens." },
  { name: "Kundrathur Taluk", district: "Kanchipuram", members: 1330, activeProposals: 6, color: "bg-accent", desc: "Local proposals and community votes for Kundrathur taluk." },
  { name: "Poonamallee Taluk", district: "Chennai", members: 965, activeProposals: 4, color: "bg-palette-dark", desc: "Civic decision-making hub for Poonamallee residents." },
  { name: "Walajabad Taluk", district: "Kanchipuram", members: 2145, activeProposals: 11, color: "bg-palette-darkest", desc: "Fast-growing DAO community covering Walajabad taluk issues." },
];

const districts = ["All Districts", ...Array.from(new Set(communities.map((c) => c.district)))];

export default function CommunitiesPage() {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("All Districts");

  const filtered = useMemo(() =>
    communities.filter((c) => {
      const byDistrict = district === "All Districts" || c.district === district;
      const byQuery = c.name.toLowerCase().includes(query.toLowerCase().trim());
      return byDistrict && byQuery;
    }),
    [district, query]
  );

  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="card p-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-palette-dark to-palette-mid flex items-center justify-center text-white text-xl font-extrabold">🏘️</div>
        <div>
          <h1 className="text-lg font-extrabold text-ui-text">Communities</h1>
          <p className="text-sm text-ui-text-muted">Explore all taluk DAO communities</p>
        </div>
      </div>

      {/* Search & filter bar */}
      <div className="card p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-text-muted text-sm">🔍</span>
          <input
            aria-label="Search communities"
            placeholder="Search taluk..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="ui-input pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {districts.map((d) => (
            <button
              key={d}
              className={`pill-tab ${district === d ? "active" : ""}`}
              onClick={() => setDistrict(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Sort row */}
      <div className="flex items-center gap-2 px-1">
        <span className="text-xs text-ui-text-muted font-semibold">SORT BY:</span>
        {["Members", "Proposals", "Name"].map((s) => (
          <button key={s} className="btn-ghost text-xs">{s}</button>
        ))}
      </div>

      {/* Community list */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="card p-6 text-center text-ui-text-muted text-sm">
            No communities match your search.
          </div>
        )}
        {filtered.map((c, i) => (
          <article key={c.name} className="community-banner hover:border-ui-text-muted transition">
            {/* Banner strip */}
            <div className={`h-8 w-full ${c.color} opacity-80`} />

            <div className="px-4 py-3 flex items-start gap-4">
              {/* Avatar */}
              <div className={`w-12 h-12 rounded-full ${c.color} flex items-center justify-center text-white font-extrabold text-lg border-4 border-white -mt-6 flex-shrink-0 shadow`}>
                {c.name[0]}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-sm font-bold text-ui-text">t/{c.name.replace(" ", "")}</h2>
                  <span className="flair bg-palette-light text-palette-dark">{c.district}</span>
                  {i === 0 && <span className="flair bg-palette-soft text-accent">🔥 Trending</span>}
                </div>
                <p className="text-xs text-ui-text-muted mt-0.5 line-clamp-1">{c.desc}</p>
                <div className="mt-2 flex items-center gap-4 text-xs text-ui-text-muted">
                  <span className="font-semibold text-ui-text">{c.members.toLocaleString()}</span>
                  <span>members</span>
                  <span className="w-1 h-1 rounded-full bg-ui-text-muted" />
                  <span className="font-semibold text-palette-dark">{c.activeProposals}</span>
                  <span>active proposals</span>
                </div>
              </div>

              {/* Join */}
              <Link to="/proposals" className="btn-join flex-shrink-0">Join</Link>
            </div>
          </article>
        ))}
      </div>

      {/* Create community CTA */}
      <div className="sidebar-widget p-4 text-center">
        <p className="text-sm font-semibold text-ui-text mb-1">Don&apos;t see your taluk?</p>
        <p className="text-xs text-ui-text-muted mb-3">Request a new community for your area.</p>
        <Link to="/contact" className="btn-primary">Request a Community</Link>
      </div>
    </div>
  );
}
