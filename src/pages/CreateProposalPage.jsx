import { useMemo, useState } from "react";
import { useDao } from "../context/DaoContext";
import { useNavigate } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { uploadProposalAttachment } from "../services/ipfsService";

const COMMUNITIES = ["Sriperumbudur Taluk", "Kundrathur Taluk", "Walajabad Taluk", "Poonamallee Taluk"];
const POST_TYPES = [
  { label: "📝 Post", id: "post", enabled: true },
  { label: "🖼️ Image", id: "image", enabled: false },
  { label: "🔗 Link", id: "link", enabled: false },
];

export default function CreateProposalPage() {
  const [title, setTitle] = useState("");
  const [community, setCommunity] = useState("Sriperumbudur Taluk");
  const [description, setDescription] = useState("");
  const [durationDays, setDurationDays] = useState(7);
  const [attachmentName, setAttachmentName] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [postType, setPostType] = useState("post");
  const { addProposal, isMutatingProposal } = useDao();
  const { isConnected } = useWallet();
  const navigate = useNavigate();

  const canSubmit = useMemo(
    () => title.trim().length >= 10 && description.trim().length >= 40,
    [title, description]
  );

  const handleSubmit = async () => {
    if (!canSubmit || !isConnected) return;
    await addProposal({ title, community, description, durationDays });
    navigate("/proposals");
  };

  const handleAttachmentUpload = async () => {
    if (!attachmentName.trim()) return;
    const uploaded = await uploadProposalAttachment(attachmentName.trim());
    setAttachmentUrl(uploaded.gatewayUrl);
  };

  return (
    <div className="space-y-3 max-w-2xl">
      {/* Page header */}
      <div className="flex items-center gap-2 mb-1">
        <h1 className="text-lg font-extrabold text-ui-text">Create a Proposal</h1>
        <span className="flair bg-ui-base-2 text-ui-text-muted">t/{community.replace(" ", "")}</span>
      </div>

      <div className="flex gap-3 items-start">
        {/* Main form */}
        <div className="flex-1 space-y-3">
          {/* Post type tabs */}
          <div className="card flex border-b border-ui-border overflow-hidden p-0">
            {POST_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                disabled={!t.enabled}
                onClick={() => setPostType(t.id)}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition ${
                  postType === t.id
                    ? "border-ui-text text-ui-text"
                    : "border-transparent text-ui-text-muted hover:bg-ui-base-2"
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Community selector */}
          <div className="card p-3">
            <label className="block text-xs font-bold text-ui-text-muted uppercase tracking-wide mb-1">
              Community
            </label>
            <select
              className="ui-input"
              value={community}
              onChange={(e) => setCommunity(e.target.value)}
            >
              {COMMUNITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Title + Description form */}
          <div className="card p-4 space-y-4">
            {/* Title */}
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <label className="text-xs font-bold text-ui-text-muted uppercase tracking-wide">Title</label>
                <span className="text-xs text-ui-text-muted">{title.length}/300</span>
              </div>
              <input
                className="ui-input"
                maxLength={300}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Install solar street lights in ward 12"
              />
              {title.length > 0 && title.trim().length < 10 && (
                <p className="text-xs text-red-500 mt-1">Minimum 10 characters</p>
              )}
            </div>

            {/* Description / Body */}
            <div>
              <label className="text-xs font-bold text-ui-text-muted uppercase tracking-wide mb-1 block">
                Description
              </label>
              {/* Formatting toolbar */}
              <div className="flex gap-1 border border-ui-border rounded-t-community px-2 py-1 bg-ui-base-3">
                {["𝐁", "𝐼", "U̲", "≡", "• •", "🔗", "📷"].map((icon) => (
                  <button key={icon} type="button" className="text-xs text-ui-text-muted hover:text-ui-text px-1.5 py-1 rounded-sm hover:bg-ui-base-2" title={icon}>
                    {icon}
                  </button>
                ))}
              </div>
              <textarea
                rows={6}
                className="ui-input rounded-t-none border-t-0"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain impact, budget estimate, implementation phases, and expected outcomes."
              />
              {description.length > 0 && description.trim().length < 40 && (
                <p className="text-xs text-red-500 mt-1">Minimum 40 characters</p>
              )}
            </div>

            {/* Attachment (IPFS) */}
            <div className="rounded-card border border-ui-border bg-ui-base-3 p-3">
              <p className="text-xs font-bold text-ui-text-muted uppercase tracking-wide mb-2">IPFS Attachment</p>
              <div className="flex gap-2">
                <input
                  className="ui-input flex-1"
                  placeholder="Filename (e.g. budget.pdf)"
                  value={attachmentName}
                  onChange={(e) => setAttachmentName(e.target.value)}
                />
                <button type="button" className="btn-secondary flex-shrink-0 text-xs" onClick={handleAttachmentUpload}>
                  Upload
                </button>
              </div>
              {attachmentUrl && (
                <p className="mt-2 text-xs text-secondary">
                  ✅ Uploaded:{" "}
                  <a href={attachmentUrl} target="_blank" rel="noreferrer" className="underline">
                    {attachmentUrl}
                  </a>
                </p>
              )}
            </div>

            {/* Voting window slider */}
            <div>
              <label className="text-xs font-bold text-ui-text-muted uppercase tracking-wide mb-2 block">
                Voting Window — <span className="text-ui-text">{durationDays} days</span>
              </label>
              <input
                type="range"
                min="3"
                max="21"
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-ui-text-muted">
                <span>3 days</span>
                <span>21 days</span>
              </div>
            </div>
          </div>

          {/* Preview card */}
          <div className="card p-3 border-l-4 border-primary">
            <p className="text-xs font-bold text-ui-text-muted uppercase tracking-wide mb-1">Preview</p>
            <p className="text-sm font-semibold text-ui-text">{title || "Your proposal title will appear here"}</p>
            <div className="mt-1 flex gap-2 flex-wrap text-xs text-ui-text-muted">
              <span>t/{community.replace(" ", "")}</span>
              <span>•</span>
              <span>Voting closes in <strong>{durationDays}</strong> days</span>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-2 justify-end">
            <button type="button" className="btn-secondary" onClick={() => navigate("/proposals")}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!canSubmit || !isConnected || isMutatingProposal}
              onClick={handleSubmit}
            >
              {!isConnected
                ? "Log in to submit"
                : isMutatingProposal
                ? "Submitting..."
                : "Post Proposal"}
            </button>
          </div>
        </div>

        {/* Sidebar tip */}
        <aside className="hidden lg:block w-60 flex-shrink-0">
          <div className="sidebar-widget space-y-3">
            <div className="rounded-t-community bg-palette-dark -mx-3 -mt-3 px-4 py-2">
              <p className="text-white font-bold text-sm">📋 Posting Tips</p>
            </div>
            <ul className="space-y-2 text-xs text-ui-text-muted">
              {[
                "Be specific about the problem and location",
                "Include estimated costs or impact",
                "Cite sources – maps, photos, reports",
                "Add an IPFS attachment for supporting docs",
                "Choose the right taluk community",
              ].map((tip, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-palette-mid font-bold">{i + 1}.</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
