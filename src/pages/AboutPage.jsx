import SectionTitle from "../components/SectionTitle";

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <SectionTitle title="About TalukDAO" subtitle="Mission-driven decentralized governance for local communities." />
      <div className="card space-y-3 text-slate-700">
        <p>
          TalukDAO helps citizens, local administrators, and volunteers collaborate on public
          initiatives with trust and transparency.
        </p>
        <p>
          Our stack includes React, Tailwind CSS, Solidity smart contracts, The Graph indexing, and
          IPFS decentralized storage.
        </p>
        <p>Every governance action is public, verifiable, and built for long-term accountability.</p>
      </div>
    </div>
  );
}
