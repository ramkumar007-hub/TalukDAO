export default function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-4 pl-3 border-l-4 border-primary">
      <h2 className="text-base font-extrabold text-ui-text">{title}</h2>
      {subtitle && <p className="text-xs text-ui-text-muted mt-0.5">{subtitle}</p>}
    </div>
  );
}
