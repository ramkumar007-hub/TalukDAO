import { Link } from "react-router-dom";
import FeatureCard from "../components/FeatureCard";
import SectionTitle from "../components/SectionTitle";

const features = [
  {
    title: "Taluk-Based Communities",
    description: "Each taluk operates as its own DAO, enabling hyperlocal decision-making."
  },
  {
    title: "Time-Decay Voting",
    description: "Votes gradually decrease in influence over time, so current priorities rise."
  },
  {
    title: "Blockchain Transparency",
    description: "Every vote and proposal is recorded on-chain for public verification."
  },
  {
    title: "Reddit-Style Discussions",
    description: "Engage in familiar threaded discussions before casting your vote."
  }
];

export default function HomePage() {
  return (
    <div className="space-y-14">
      <section className="rounded-3xl bg-gradient-to-br from-primary to-blue-900 px-6 py-14 text-white sm:px-10">
        <p className="mb-3 inline-block rounded-full bg-white/20 px-4 py-1 text-xs font-semibold">
          Community-Driven Governance
        </p>
        <h1 className="max-w-4xl text-3xl font-extrabold leading-tight sm:text-5xl">
          Empowering Local Communities Through Decentralized Governance
        </h1>
        <p className="mt-5 max-w-2xl text-blue-100">
          Participate in transparent decision-making within your taluk using secure blockchain
          voting.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/dashboard" className="btn-primary bg-secondary text-white hover:bg-emerald-700">
            Connect Wallet
          </Link>
          <Link to="/communities" className="btn-primary bg-white text-primary hover:bg-slate-100">
            Join Your Community
          </Link>
          <Link to="/how-it-works" className="btn-secondary border-white/40 bg-transparent text-white">
            Learn How It Works
          </Link>
        </div>
      </section>

      <section>
        <SectionTitle
          title="How TalukDAO Works"
          subtitle="State -> District -> Taluk communities operate like local governance hubs with transparent and accountable decision-making."
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Communities Preview" subtitle="Explore active taluk governance units." />
        <div className="grid gap-4 md:grid-cols-3">
          {["Mysuru Taluk", "Anekal Taluk", "Udupi Taluk"].map((name) => (
            <div key={name} className="card">
              <h3 className="text-lg font-semibold">{name}</h3>
              <p className="mt-2 text-slate-600">Active proposals, moderators, and local citizens.</p>
              <Link to="/communities" className="mt-4 inline-block text-sm font-semibold text-primary">
                Explore Your Taluk
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
