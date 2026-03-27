import SectionTitle from "../components/SectionTitle";
import { useMemo, useState } from "react";

const communities = [
  { name: "Mysuru Taluk", district: "Mysuru", members: 1824, activeProposals: 9 },
  { name: "Mandya Taluk", district: "Mandya", members: 1330, activeProposals: 6 },
  { name: "Belagavi Taluk", district: "Belagavi", members: 965, activeProposals: 4 },
  { name: "Anekal Taluk", district: "Bengaluru Rural", members: 2145, activeProposals: 11 }
];

export default function CommunitiesPage() {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("All Districts");

  const filteredCommunities = useMemo(() => {
    return communities.filter((community) => {
      const byDistrict = district === "All Districts" || community.district === district;
      const byQuery = community.name.toLowerCase().includes(query.toLowerCase().trim());
      return byDistrict && byQuery;
    });
  }, [district, query]);

  return (
    <div className="space-y-6">
      <SectionTitle title="Communities" subtitle="Search and filter all taluk communities." />
      <div className="card flex flex-col gap-3 sm:flex-row">
        <input
          aria-label="Search communities"
          placeholder="Search taluk..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <select
          className="rounded-xl border border-slate-300 px-4 py-3"
          value={district}
          onChange={(event) => setDistrict(event.target.value)}
        >
          <option>All Districts</option>
          <option>Mysuru</option>
          <option>Mandya</option>
          <option>Belagavi</option>
          <option>Bengaluru Rural</option>
        </select>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {filteredCommunities.map((community) => (
          <article key={community.name} className="card">
            <h3 className="text-lg font-semibold">{community.name}</h3>
            <p className="mt-2 text-slate-600">Subreddit-style local DAO with governance channels.</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
              <span className="rounded-full bg-slate-100 px-3 py-1">{community.district}</span>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-primary">
                {community.members} members
              </span>
              <span className="rounded-full bg-green-50 px-3 py-1 text-green-700">
                {community.activeProposals} active proposals
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
