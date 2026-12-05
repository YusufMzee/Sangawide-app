import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import FacultiesPage from './pages/FacultiesPage';
import FacultyPage from './pages/FacultyPage';
import SearchPage from './pages/SearchPage';
import NewsPage from './pages/NewsPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import StudentAuthPage from './pages/StudentAuthPage';
import StudentDashboard from './pages/StudentDashboard';
import StudentProfilePage from './pages/StudentProfilePage';
import CatalogPage, { type CatalogCategory } from './pages/CatalogPage';
import OfflineScreen from './components/OfflineScreen';
import WhatsAppIcon from './components/WhatsAppIcon';
import BottomNav from './components/BottomNav';
import { StudentAuthProvider, useStudentAuth } from './lib/student-auth';

interface PageData {
  facultyId?: string;
  query?: string;
  departmentId?: string;
  courseId?: string;
  view?: 'departments' | 'courses' | 'papers';
  category?: CatalogCategory;
}

interface HistoryEntry {
  page: string;
  data: PageData;
}

const HOME_PAGE = 'home';
const AUTH_PAGE = 'student-auth';

function AppContent() {
  const { user, loading: authLoading, isPasswordRecovery } = useStudentAuth();
  const [currentPage, setCurrentPage] = useState(AUTH_PAGE);
  const [pageData, setPageData] = useState<PageData>({});
  const [showFooter, setShowFooter] = useState(false);
  const [, setHistory] = useState<HistoryEntry[]>([{ page: AUTH_PAGE, data: {} }]);
  const [authResolved, setAuthResolved] = useState(false);

  // Pages that don't require auth: student-auth (login/signup/verify), login (admin), admin
  const PUBLIC_PAGES = new Set(['student-auth', 'login', 'admin']);

  const isAllowed = (page: string) => {
    if (PUBLIC_PAGES.has(page)) return true;
    if (!user) return false;
    return true;
  };

  useEffect(() => {
    if (authLoading) return;
    if (authResolved) return;
    setAuthResolved(true);
    // If recovering password, always land on the auth page (which shows the reset view)
    const initialPage = isPasswordRecovery ? AUTH_PAGE : user ? HOME_PAGE : AUTH_PAGE;
    setCurrentPage(initialPage);
    setShowFooter(initialPage !== AUTH_PAGE);
    setHistory([{ page: initialPage, data: {} }]);
    window.history.replaceState({ page: initialPage, data: {} }, '');
    window.history.pushState({ page: initialPage, data: {} }, '');
  }, [authLoading, authResolved, user, isPasswordRecovery]);

  // If password recovery is active, force the auth page (reset view) regardless of session state
  useEffect(() => {
    if (authLoading || !authResolved) return;
    if (isPasswordRecovery && currentPage !== AUTH_PAGE) {
      setCurrentPage(AUTH_PAGE);
      setShowFooter(false);
      setHistory([{ page: AUTH_PAGE, data: {} }]);
    }
  }, [isPasswordRecovery, authLoading, authResolved, currentPage]);

  // Redirect to auth page if user becomes unauthenticated while on a protected page
  useEffect(() => {
    if (authLoading || !authResolved) return;
    if (!isAllowed(currentPage)) {
      setCurrentPage(AUTH_PAGE);
      setShowFooter(false);
      setHistory([{ page: AUTH_PAGE, data: {} }]);
    }
  }, [user, authLoading, authResolved, currentPage]);

  const handleNavigate = useCallback(
    (page: string, data?: Record<string, unknown>) => {
      if (!isAllowed(page)) {
        setCurrentPage(AUTH_PAGE);
        setPageData({});
        setShowFooter(false);
        setHistory([{ page: AUTH_PAGE, data: {} }]);
        window.scrollTo(0, 0);
        return;
      }
      const typedData = (data || {}) as PageData;
      setCurrentPage(page);
      setPageData(typedData);
      setShowFooter(page !== 'login' && page !== 'admin' && page !== 'student-auth');
      window.scrollTo(0, 0);
      setHistory((prev) => [...prev, { page, data: typedData }]);
      window.history.pushState({ page, data: typedData }, '');
    },
    [user, isPasswordRecovery]
  );

  const handleBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) {
        window.history.pushState({ page: HOME_PAGE, data: {} }, '');
        return prev;
      }
      const newHistory = prev.slice(0, -1);
      const entry = newHistory[newHistory.length - 1];
      setCurrentPage(entry.page);
      setPageData(entry.data);
      setShowFooter(entry.page !== 'login' && entry.page !== 'admin' && entry.page !== 'student-auth');
      return newHistory;
    });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      handleBack();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [handleBack]);

  const renderPage = () => {
    if (!isAllowed(currentPage)) {
      return <StudentAuthPage onNavigate={handleNavigate} />;
    }
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'dashboard':
        return <StudentDashboard onNavigate={handleNavigate} />;
      case 'profile':
        return <StudentProfilePage onNavigate={handleNavigate} />;
      case 'faculties':
        return <FacultiesPage onNavigate={handleNavigate} />;
      case 'catalog':
        return <CatalogPage category={pageData.category || 'faculties'} onNavigate={handleNavigate} />;
      case 'faculty':
        return (
          <FacultyPage
            key={`${pageData.facultyId || ''}:${pageData.departmentId || ''}:${pageData.courseId || ''}:${pageData.view || ''}`}
            facultyId={pageData.facultyId as string}
            initialDepartmentId={pageData.departmentId as string | undefined}
            initialCourseId={pageData.courseId as string | undefined}
            initialView={pageData.view}
            onNavigate={handleNavigate}
          />
        );
      case 'search':
        return <SearchPage query={pageData.query as string} onNavigate={handleNavigate} />;
      case 'news':
        return <NewsPage />;
      case 'student-auth':
        return <StudentAuthPage onNavigate={handleNavigate} />;
      case 'login':
        return <LoginPage onNavigate={handleNavigate} />;
      case 'admin':
        return <AdminPage onNavigate={handleNavigate} />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {currentPage !== 'login' && currentPage !== 'student-auth' && <Header currentPage={currentPage} onNavigate={handleNavigate} />}
      <main className="flex-1 pb-16 md:pb-0">{renderPage()}</main>
      {showFooter && <Footer />}
      {currentPage !== 'login' && currentPage !== 'student-auth' && currentPage !== 'admin' && (
        <BottomNav currentPage={currentPage} onNavigate={handleNavigate} />
      )}
      {currentPage !== 'login' && currentPage !== 'student-auth' && <a href="https://wa.me/265994973601?text=Hello%20SANGAWIDE%20administrator" target="_blank" rel="noreferrer" aria-label="Chat with the SANGAWIDE administrator on WhatsApp" className="fixed right-5 bottom-20 md:bottom-6 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform"><WhatsAppIcon className="w-7 h-7" /></a>}
      <OfflineScreen />
    </div>
  );
}

function App() {
  return (
    <StudentAuthProvider>
      <AppContent />
    </StudentAuthProvider>
  );
}

export default App;
