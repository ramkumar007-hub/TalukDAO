import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";

const HomePage = lazy(() => import("./pages/HomePage"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const CommunitiesPage = lazy(() => import("./pages/CommunitiesPage"));
const ProposalsPage = lazy(() => import("./pages/ProposalsPage"));
const CreateProposalPage = lazy(() => import("./pages/CreateProposalPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProposalDetailPage = lazy(() => import("./pages/ProposalDetailPage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<div className="card">Loading page...</div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/proposals" element={<ProposalsPage />} />
          <Route path="/proposals/:proposalId" element={<ProposalDetailPage />} />
          <Route path="/create-proposal" element={<CreateProposalPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
