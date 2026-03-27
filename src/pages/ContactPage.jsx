import SectionTitle from "../components/SectionTitle";

export default function ContactPage() {
  return (
    <div className="space-y-6">
      <SectionTitle title="Contact" subtitle="Reach the TalukDAO support and community team." />
      <form className="card space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Name</span>
          <input className="w-full rounded-xl border border-slate-300 px-4 py-3" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Email</span>
          <input type="email" className="w-full rounded-xl border border-slate-300 px-4 py-3" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Message</span>
          <textarea rows="5" className="w-full rounded-xl border border-slate-300 px-4 py-3" />
        </label>
        <button type="button" className="btn-primary">
          Send Message
        </button>
      </form>
    </div>
  );
}
