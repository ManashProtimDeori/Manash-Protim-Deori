import { Gallery } from './components/expedition/Gallery';
import { Expedition } from './components/expedition/Expedition';
import { TourDestinations, TourPath } from './components/tour/TourPath';
import { LifecyclePage } from './features/lifecycle/Lifecycle';
import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { DataProvider, useData } from './context/DataContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CommandPalette } from './components/common/CommandPalette';
import { BoldPunctuationCleaner } from './components/common/BoldPunctuationCleaner';
const EditorModal = lazy(() => import('./components/editor/EditorModal').then(m => ({ default: m.EditorModal })));
import { NotificationToast } from './components/editor/NotificationToast';
import { GlobalEditBar } from './components/editor/GlobalEditBar';

// Pages
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { CanonicalStrategyLabPage } from './pages/CanonicalStrategyLabPage';
import { OlamAfricaGrowthStrategyPage } from './pages/OlamAfricaGrowthStrategyPage';
import { CommercialEVGrowthAdvisoryPage } from './pages/CommercialEVGrowthAdvisoryPage';
import { MeghalayaStrategicCommunicationsPage } from './pages/MeghalayaStrategicCommunicationsPage';
const HyderabadPoliticalIntelligencePage = lazy(() => import('./pages/HyderabadPoliticalIntelligencePage').then(m => ({ default: m.HyderabadPoliticalIntelligencePage })));
import { LabPage } from './pages/LabPage';
import { ToolsPage } from './pages/ToolsPage';
import { ToolDetailPage } from './pages/ToolDetailPage';
import { AgriCaseStudyPage } from './pages/AgriCaseStudyPage';
import { WritingPage } from './pages/WritingPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ResearchPage } from './pages/ResearchPage';
const GoaGovernanceResearchPage = lazy(() => import('./pages/GoaGovernanceResearchPage').then(m => ({ default: m.GoaGovernanceResearchPage })));
import { ResearchDetailPage } from './pages/ResearchDetailPage';
import { DirectorOSPage } from './pages/DirectorOSPage';
import { AboutPage } from './pages/AboutPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { ResumePage } from './pages/ResumePage';
import { QuickProfilePage } from './pages/QuickProfilePage';
import { QuickUSGrowthPage } from './pages/QuickUSGrowthPage';
import { NowPage } from './pages/NowPage';
import { UsesPage } from './pages/UsesPage';
import { ArchivePage } from './pages/ArchivePage';
import { ContactPage } from './pages/ContactPage';
import { InquiryInboxPage } from './pages/InquiryInboxPage';
import { ChangelogPage } from './pages/ChangelogPage';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
const StudioPage = lazy(() => import('./pages/StudioPage').then(m => ({ default: m.StudioPage })));
import { NotFoundPage } from './pages/NotFoundPage';

// Scroll to top automatically upon route navigation
const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (pathname === '/trek') return;
    const stop = pathname === '/portfolio' && hash ? document.getElementById(hash.slice(1)) : null;
    if (stop) stop.scrollIntoView({ behavior: 'instant' });
    else if (!hash || pathname === '/portfolio') window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

export const AppContent: React.FC = () => {
  const { isOwner } = useAuth();
  const { pathname, hash } = useLocation();
  const isHome = pathname === '/portfolio';
  const isExpedition = pathname === '/' || pathname === '/trek';
  const showTour = isHome || /^\/(work|lab|tools|writing|research|about|archive|director-os|experience|uses|now|contact)(\/|$)/.test(pathname);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const { isEditMode, toggleEditMode } = useData();

  // Global Keyboard Shortcuts (⌘K or Ctrl+K for search, ⌘E or Ctrl+E for Edit Mode)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        toggleEditMode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleEditMode]);

  return (
    <div className="site-app-shell min-h-screen flex flex-col transition-colors duration-200">
      <BoldPunctuationCleaner />
      <a href="#main-content" className="skip-link">Skip to content</a><ScrollToTop />
      
      {/* Top Bar Header */}
      {pathname !== '/' && <Header onOpenCommand={() => setCommandPaletteOpen(true)} />}

      {/* Main Page Canvas */}
      {!isExpedition && !/^\/(login|studio|admin|inquiries)/.test(pathname) && <nav className="exhibition-return" aria-label="Exhibition navigation"><Link to="/">← Exhibition on the water</Link><span>{pathname.split('/')[1].replaceAll('-', ' ')}</span></nav>}
      <main id="main-content" className={isExpedition ? 'flex-1 expedition-main' : showTour ? 'flex-1 tour-main' : 'flex-1'}><Suspense fallback={<p className="p-8">Loading workspace…</p>}>
        <Routes>
          <Route path="/" element={hash && hash !== '#main-content'
            ? <Navigate to={'/portfolio' + hash} replace />
            : <Gallery />} />
          <Route path="/trek" element={<Expedition />} />
          <Route path="/portfolio" element={<HomePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/canonical-competitive-strategy" element={<CanonicalStrategyLabPage />} />
          <Route path="/work/quick-us-growth-strategy" element={<QuickUSGrowthPage />} />
          <Route path="/work/olam-africa-growth-strategy" element={<OlamAfricaGrowthStrategyPage />} />
          <Route path="/work/india-commercial-ev-growth-advisory" element={<CommercialEVGrowthAdvisoryPage />} />
          <Route path="/work/strategic-communications-meghalaya" element={<MeghalayaStrategicCommunicationsPage />} />
          <Route path="/work/hyderabad-political-intelligence" element={<HyderabadPoliticalIntelligencePage />} />
          <Route path="/work/quick-us-growth" element={<QuickUSGrowthPage />} />
          <Route path="/work/email-lifecycle" element={<LifecyclePage key="hubspot" platform="hubspot" />} />
          <Route path="/work/klaviyo-lifecycle" element={<LifecyclePage key="klaviyo" platform="klaviyo" />} />
          <Route path="/work/:id" element={<ProjectDetailPage />} />
          <Route path="/director-os" element={<DirectorOSPage />} />
          <Route path="/lab" element={<LabPage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/tools/agri-commercial-intelligence-engine/case-study" element={<AgriCaseStudyPage />} />
          <Route path="/tools/:tool" element={<ToolDetailPage />} />
          <Route path="/writing" element={<WritingPage />} />
          <Route path="/writing/:slug" element={<ArticleDetailPage />} />
          <Route path="/research" element={<ResearchPage />} />
          <Route path="/research/goa-governance-2019-2026" element={<GoaGovernanceResearchPage />} />
          <Route path="/research/:slug" element={<ResearchDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/quick-profile" element={<QuickProfilePage />} />
          <Route path="/now" element={<NowPage />} />
          <Route path="/uses" element={<UsesPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/inquiries" element={<ProtectedRoute><InquiryInboxPage /></ProtectedRoute>} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/studio" element={<ProtectedRoute><StudioPage /></ProtectedRoute>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<ProtectedRoute><StudioPage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage onOpenCommand={() => setCommandPaletteOpen(true)} />} />
        </Routes></Suspense>
        {showTour && !isHome && <TourDestinations />}
      </main>
      {showTour && <TourPath home={isHome} />}

      {/* Global Command Palette */}
      <CommandPalette 
        isOpen={commandPaletteOpen} 
        onClose={() => setCommandPaletteOpen(false)} 
      />

      {/* Universal Content Editor Modal */}
      {isOwner && <Suspense fallback={null}><EditorModal /></Suspense>}

      {/* Global Floating Edit Controls */}
      {isOwner && <GlobalEditBar />}

      {/* Notification Toast */}
      <NotificationToast />

      {/* Intentional Footer */}
      {!isExpedition && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider><ThemeProvider>
      <DataProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </DataProvider>
    </ThemeProvider></AuthProvider>
  );
}
