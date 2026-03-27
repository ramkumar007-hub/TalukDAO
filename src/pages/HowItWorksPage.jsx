import SectionTitle from "../components/SectionTitle";
import { useMemo, useState } from "react";

export default function HowItWorksPage() {
  const [voteWeight, setVoteWeight] = useState(100);
  const [lambda, setLambda] = useState(0.06);
  const [hours, setHours] = useState(18);

  const score = useMemo(() => {
    const value = voteWeight * Math.exp(-lambda * hours);
    return Math.max(0, value);
  }, [voteWeight, lambda, hours]);

  return (
    <div className="space-y-8">
      <SectionTitle
        title="How It Works"
        subtitle="TalukDAO combines community-first participation with transparent blockchain governance."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <article className="card">
          <h3 className="font-semibold">DAO Governance</h3>
          <p className="mt-2 text-slate-600">
            Members propose initiatives, discuss openly, and finalize decisions through secure voting.
          </p>
        </article>
        <article className="card">
          <h3 className="font-semibold">Taluk Community Model</h3>
          <p className="mt-2 text-slate-600">
            Every taluk has its own feed, moderators, and proposal lifecycle.
          </p>
        </article>
        <article className="card">
          <h3 className="font-semibold">Time-Decay Voting</h3>
          <p className="mt-2 text-slate-600">
            score = vote_weight * e^(-lambda * time). Recent, relevant engagement carries more
            weight than old activity.
          </p>
        </article>
        <article className="card">
          <h3 className="font-semibold">Blockchain Transparency</h3>
          <p className="mt-2 text-slate-600">
            Smart contracts store immutable vote and proposal records with explorer links.
          </p>
        </article>
      </div>
      <section className="card">
        <h3 className="text-lg font-semibold text-slate-900">Time-Decay Simulator</h3>
        <p className="mt-1 text-sm text-slate-600">score = vote_weight * e^(-lambda * time)</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="text-sm font-medium">Vote Weight: {voteWeight}</span>
            <input
              type="range"
              min="10"
              max="300"
              value={voteWeight}
              onChange={(event) => setVoteWeight(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Lambda: {lambda.toFixed(2)}</span>
            <input
              type="range"
              min="0.01"
              max="0.2"
              step="0.01"
              value={lambda}
              onChange={(event) => setLambda(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Elapsed Time: {hours} hours</span>
            <input
              type="range"
              min="1"
              max="96"
              value={hours}
              onChange={(event) => setHours(Number(event.target.value))}
              className="mt-2 w-full"
            />
          </label>
        </div>
        <div className="mt-4 rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-700">
            Current score: <span className="font-bold text-primary">{score.toFixed(2)}</span>
          </p>
          <div className="mt-3 h-3 rounded-full bg-slate-200">
            <div
              className="h-3 rounded-full bg-gradient-to-r from-primary to-secondary"
              style={{ width: `${Math.min(100, (score / voteWeight) * 100)}%` }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
