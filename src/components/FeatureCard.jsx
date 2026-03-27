export default function FeatureCard({ title, description }) {
  return (
    <article className="card">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-slate-600">{description}</p>
    </article>
  );
}
