import { useEffect, useMemo, useState } from "react";
import SectionTitle from "../components/SectionTitle";
import { useDao } from "../context/DaoContext";
import { CHAIN_NAME } from "../utils/blockchain";

function statusColor(status) {
  if (status === "Completed") return "text-green-700 bg-green-50";
  if (status === "Trending") return "text-amber-700 bg-amber-50";
  return "text-blue-700 bg-blue-50";
}

function toCsv(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const headerLine = headers.map(escape).join(",");
  const lines = rows.map((row) => headers.map((key) => escape(row[key])).join(","));
  return [headerLine, ...lines].join("\n");
}

function downloadCsv(filename, rows) {
  const csv = toCsv(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function MiniBarChart({ rows, colorClass = "bg-primary" }) {
  const max = rows.length ? Math.max(...rows.map((row) => row.value)) : 1;
  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[120px_1fr_32px] items-center gap-2 text-sm">
          <span className="truncate text-slate-600">{row.label}</span>
          <div className="h-3 rounded-full bg-slate-100">
            <div
              className={`h-3 rounded-full ${colorClass}`}
              style={{ width: `${max === 0 ? 0 : (row.value / max) * 100}%` }}
            />
          </div>
          <span className="text-right font-semibold text-slate-700">{row.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const { proposals, votesCast, commentsCount, recentTransactions, isLoadingProposals } = useDao();
  const [range, setRange] = useState("30d");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(new Date());

  useEffect(() => {
    if (!autoRefresh) {
      return;
    }
    const timer = setInterval(() => {
      setRefreshTick((value) => value + 1);
      setLastRefreshedAt(new Date());
    }, 5000);
    return () => clearInterval(timer);
  }, [autoRefresh]);

  const filteredTransactions = useMemo(() => {
    const now = Date.now();
    let from = null;
    if (range === "24h") from = now - 24 * 60 * 60 * 1000;
    if (range === "7d") from = now - 7 * 24 * 60 * 60 * 1000;
    if (range === "30d") from = now - 30 * 24 * 60 * 60 * 1000;
    const startTs = startDate ? new Date(startDate).getTime() : null;
    const endTs = endDate ? new Date(`${endDate}T23:59:59`).getTime() : null;

    return recentTransactions.filter((tx) => {
      const ts = new Date(tx.createdAt).getTime();
      const byRange = from ? ts >= from : true;
      const byStart = startTs ? ts >= startTs : true;
      const byEnd = endTs ? ts <= endTs : true;
      return byRange && byStart && byEnd;
    });
  }, [range, startDate, endDate, recentTransactions, refreshTick]);

  const analytics = useMemo(() => {
    const byTaluk = proposals.reduce((acc, proposal) => {
      acc[proposal.taluk] = (acc[proposal.taluk] ?? 0) + 1;
      return acc;
    }, {});

    const byStatus = proposals.reduce((acc, proposal) => {
      acc[proposal.status] = (acc[proposal.status] ?? 0) + 1;
      return acc;
    }, {});

    const topProposals = [...proposals].sort((a, b) => b.votes - a.votes).slice(0, 5);

    const txByAction = filteredTransactions.reduce((acc, tx) => {
      acc[tx.action] = (acc[tx.action] ?? 0) + 1;
      return acc;
    }, {});

    return { byTaluk, byStatus, topProposals, txByAction };
  }, [proposals, filteredTransactions]);

  const dailyTxRows = useMemo(() => {
    const now = new Date();
    const days = 7;
    const map = {};
    for (let i = days - 1; i >= 0; i -= 1) {
      const date = new Date(now);
      date.setDate(now.getDate() - i);
      const key = date.toISOString().slice(0, 10);
      map[key] = 0;
    }
    filteredTransactions.forEach((tx) => {
      const key = String(tx.createdAt).slice(0, 10);
      if (Object.hasOwn(map, key)) {
        map[key] += 1;
      }
    });
    return Object.entries(map).map(([label, value]) => ({ label: label.slice(5), value }));
  }, [filteredTransactions]);

  const talukRows = useMemo(
    () => Object.entries(analytics.byTaluk).map(([label, value]) => ({ label, value })),
    [analytics.byTaluk]
  );

  const statusRows = useMemo(
    () => Object.entries(analytics.byStatus).map(([label, value]) => ({ label, value })),
    [analytics.byStatus]
  );

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Governance Analytics"
        subtitle="Monitor proposal velocity, participation, and on-chain engagement across taluks."
      />

      <div className="card flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(event) => setAutoRefresh(event.target.checked)}
            />
            Auto-refresh
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Range</span>
            <select
              className="rounded-xl border border-slate-300 px-3 py-2"
              value={range}
              onChange={(event) => setRange(event.target.value)}
            >
              <option value="24h">Last 24h</option>
              <option value="7d">Last 7d</option>
              <option value="30d">Last 30d</option>
              <option value="all">All time</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Start date</span>
            <input
              type="date"
              className="rounded-xl border border-slate-300 px-3 py-2"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">End date</span>
            <input
              type="date"
              className="rounded-xl border border-slate-300 px-3 py-2"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="self-center text-xs text-slate-500">
            Refreshed: {lastRefreshedAt.toLocaleTimeString()}
          </span>
          <button
            type="button"
            className="btn-secondary !px-3 !py-2 text-sm"
            onClick={() =>
              downloadCsv(
                "talukdao-proposals.csv",
                proposals.map((item) => ({
                  id: item.id,
                  title: item.title,
                  taluk: item.taluk,
                  status: item.status,
                  votes: item.votes,
                  comments: item.comments.length
                }))
              )
            }
          >
            Export Proposals CSV
          </button>
          <button
            type="button"
            className="btn-secondary !px-3 !py-2 text-sm"
            onClick={() => downloadCsv("talukdao-transactions.csv", filteredTransactions)}
          >
            Export Transactions CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="card">
          <p className="text-sm text-slate-500">Total Proposals</p>
          <p className="mt-2 text-3xl font-bold text-primary">{proposals.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Votes Cast</p>
          <p className="mt-2 text-3xl font-bold text-secondary">{votesCast}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Comments</p>
          <p className="mt-2 text-3xl font-bold text-accent">{commentsCount}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">{CHAIN_NAME} Transactions</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{filteredTransactions.length}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card">
          <h3 className="text-lg font-semibold text-slate-900">Proposal Status Mix</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(analytics.byStatus).map(([status, count]) => (
              <span key={status} className={`rounded-full px-3 py-1 text-sm font-semibold ${statusColor(status)}`}>
                {status}: {count}
              </span>
            ))}
          </div>
          <div className="mt-4">
            <MiniBarChart rows={statusRows} colorClass="bg-secondary" />
          </div>
        </section>

        <section className="card">
          <h3 className="text-lg font-semibold text-slate-900">Proposal Distribution by Taluk</h3>
          <div className="mt-3">
            <MiniBarChart rows={talukRows} colorClass="bg-primary" />
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card">
          <h3 className="text-lg font-semibold text-slate-900">Daily Transaction Volume (7 Days)</h3>
          <p className="mt-1 text-sm text-slate-600">Recent on-chain activity trend by day.</p>
          <div className="mt-3">
            <MiniBarChart rows={dailyTxRows} colorClass="bg-accent" />
          </div>
        </section>

        <section className="card">
          <h3 className="text-lg font-semibold text-slate-900">Top Proposals by Score</h3>
          {isLoadingProposals ? (
            <p className="mt-3 text-sm text-slate-600">Loading analytics...</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {analytics.topProposals.map((proposal) => (
                <li key={proposal.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  <span className="font-medium">{proposal.title}</span> - score {proposal.votes}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h3 className="text-lg font-semibold text-slate-900">Transaction Action Breakdown</h3>
          <ul className="mt-3 space-y-2">
            {Object.entries(analytics.txByAction).length === 0 ? (
              <li className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">No on-chain actions yet.</li>
            ) : (
              Object.entries(analytics.txByAction).map(([action, count]) => (
                <li key={action} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <span className="text-slate-700">{action}</span>
                  <span className="font-semibold text-primary">{count}</span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
