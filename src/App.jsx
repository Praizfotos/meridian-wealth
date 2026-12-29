import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, useParams, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './store.jsx';
import { HomePage, FeaturesPage, PricingPage, AboutPage, InsightsPage, ArticlePage, ContactPage, FaqPage, LegalPage, AuthPage } from './pages/marketing.jsx';
import { OverviewPage, PortfolioPage, GoalsPage, ActivityPage, AppInsightsPage, CardsPage, AutoPage, SettingsPage } from './pages/app.jsx';

function ScrollTop() {
  const { pathname } = useLocation();
  const { closeModal } = useStore();
  useEffect(() => { closeModal(); window.scrollTo(0, 0); document.title = 'Meridian Wealth. AI wealth management for the UK.'; }, [pathname]); // eslint-disable-line
  return null;
}
const Article = () => <ArticlePage slug={useParams().slug} />;
const Legal = () => <LegalPage kind={useParams().kind} />;

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <ScrollTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/insights/:slug" element={<Article />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/legal/:kind" element={<Legal />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/app" element={<Navigate to="/app/overview" replace />} />
          <Route path="/app/overview" element={<OverviewPage />} />
          <Route path="/app/portfolio" element={<PortfolioPage />} />
          <Route path="/app/goals" element={<GoalsPage />} />
          <Route path="/app/activity" element={<ActivityPage />} />
          <Route path="/app/insights" element={<AppInsightsPage />} />
          <Route path="/app/cards" element={<CardsPage />} />
          <Route path="/app/auto-invest" element={<AutoPage />} />
          <Route path="/app/settings" element={<SettingsPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
}
