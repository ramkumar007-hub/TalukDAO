export default function FeatureCard({ title, description, icon }) {
  return (
    <div className="sidebar-widget flex gap-3 p-3 hover:bg-ui-base-3 transition">
      {icon && <span className="text-2xl flex-shrink-0">{icon}</span>}
      <div>
        <p className="text-sm font-semibold text-ui-text">{title}</p>
        <p className="text-xs text-ui-text-muted mt-0.5 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
