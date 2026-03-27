import SectionTitle from "../components/SectionTitle";
import { useMemo, useState } from "react";
import { useDao } from "../context/DaoContext";
import { useNavigate } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { uploadProposalAttachment } from "../services/ipfsService";

export default function CreateProposalPage() {
  const [title, setTitle] = useState("");
  const [community, setCommunity] = useState("Mysuru Taluk");
  const [description, setDescription] = useState("");
  const [durationDays, setDurationDays] = useState(7);
  const [attachmentName, setAttachmentName] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const { addProposal, isMutatingProposal } = useDao();
  const { isConnected } = useWallet();
  const navigate = useNavigate();

  const canSubmit = useMemo(() => {
    return title.trim().length >= 10 && description.trim().length >= 40;
  }, [title, description]);

  const handleSubmit = async () => {
    if (!canSubmit || !isConnected) {
      return;
    }
    await addProposal({ title, community, description, durationDays });
    navigate("/proposals");
  };

  const handleAttachmentUpload = async () => {
    if (!attachmentName.trim()) {
      return;
    }
    const uploaded = await uploadProposalAttachment(attachmentName.trim());
    setAttachmentUrl(uploaded.gatewayUrl);
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Create Proposal" subtitle="Submit a governance proposal to your taluk DAO." />
      <form className="card space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Title</span>
          <input
            className="w-full rounded-xl border border-slate-300 px-4 py-3"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex: Install solar street lights in ward 12"
          />
          <span className="mt-1 block text-xs text-slate-500">Minimum 10 characters</span>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Taluk Community</span>
          <select
            className="w-full rounded-xl border border-slate-300 px-4 py-3"
            value={community}
            onChange={(event) => setCommunity(event.target.value)}
          >
            <option>Mysuru Taluk</option>
            <option>Mandya Taluk</option>
            <option>Anekal Taluk</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Description</span>
          <textarea
            rows="6"
            className="w-full rounded-xl border border-slate-300 px-4 py-3"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Explain impact, budget estimate, implementation phases, and expected outcomes."
          />
          <span className="mt-1 block text-xs text-slate-500">Minimum 40 characters</span>
        </label>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-800">Proposal Attachment (IPFS)</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              className="w-full rounded-xl border border-slate-300 px-4 py-2"
              placeholder="Attachment name (eg: budget.pdf)"
              value={attachmentName}
              onChange={(event) => setAttachmentName(event.target.value)}
            />
            <button type="button" className="btn-secondary !px-4 !py-2 text-sm" onClick={handleAttachmentUpload}>
              Upload to IPFS
            </button>
          </div>
          {attachmentUrl ? (
            <p className="mt-2 text-xs text-slate-600">
              Uploaded:{" "}
              <a href={attachmentUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                {attachmentUrl}
              </a>
            </p>
          ) : null}
        </div>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Voting Window</span>
          <input
            type="range"
            min="3"
            max="21"
            value={durationDays}
            onChange={(event) => setDurationDays(Number(event.target.value))}
            className="w-full"
          />
          <span className="text-sm text-slate-600">{durationDays} days</span>
        </label>
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">Preview</p>
          <p className="mt-2 text-sm text-slate-600">
            Community: <span className="font-medium">{community}</span>
          </p>
          <p className="text-sm text-slate-600">
            Voting closes in: <span className="font-medium">{durationDays} days</span>
          </p>
        </div>
        <button
          type="button"
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!canSubmit || !isConnected || isMutatingProposal}
          onClick={handleSubmit}
        >
          {!isConnected ? "Connect wallet to submit" : isMutatingProposal ? "Submitting..." : "Submit Proposal"}
        </button>
      </form>
    </div>
  );
}
