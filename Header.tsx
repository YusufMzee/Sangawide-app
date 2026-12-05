import { useState, useEffect } from 'react';
import { Menu, X, LogOut, Download, GraduationCap, Shield, AlertTriangle, Moon, Sun } from 'lucide-react';
import { isAdminLoggedIn, adminLogout, getAdminSession } from '../lib/auth';
import { useStudentAuth } from '../lib/student-auth';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function Header({ currentPage, onNavigate }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('sangawide_theme') === 'dark');
  const isAdmin = isAdminLoggedIn();
  const admin = getAdminSession();
  const { user: studentUser, signOut: studentSignOut } = useStudentAuth();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('sangawide_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    });
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const showInstallButton = !!installPrompt && !isInstalled;

  const toggleTheme = () => setIsDarkMode((current) => !current);

  const handleAdminLogout = () => {
    adminLogout();
    onNavigate('home');
    setIsMenuOpen(false);
  };

  const handleStudentSignOut = async () => {
    setShowSignOutConfirm(false);
    setIsMenuOpen(false);
    await studentSignOut();
    onNavigate('home');
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    ...(studentUser ? [{ id: 'dashboard', label: 'Dashboard' }, { id: 'profile', label: 'Profile' }] : []),
    { id: 'faculties', label: 'Faculties' },
    { id: 'search', label: 'Search' },
    { id: 'news', label: 'Report an Issue' },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-gray-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md flex-shrink-0">
              <img src="/logo.png" alt="Mzuzu University" className="w-full h-full object-contain bg-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">SANGAWIDE</h1>
              <p className="text-xs text-gray-500 -mt-0.5"> Green Intellectual</p>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentPage === item.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-gray-100 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {showInstallButton && (
              <button
                onClick={handleInstall}
                className="ml-2 px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Install App
              </button>
            )}

            {/* Student auth section */}
            {studentUser ? (
              <div className="flex items-center gap-2 ml-4 pl-4 border-l border-gray-200">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700 max-w-[120px] truncate">
                    {studentUser.email}
                  </span>
                </div>
                <button
                  onClick={() => setShowSignOutConfirm(true)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors flex items-center gap-1"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('student-auth')}
                className="ml-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <GraduationCap className="w-4 h-4" />
                Sign In
              </button>
            )}

            {/* Admin auth section */}
            {isAdmin ? (
              <div className="flex items-center gap-2 ml-2 pl-2 border-l border-gray-200">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-lg">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">{admin?.name}</span>
                </div>
                <button
                  onClick={() => onNavigate('admin')}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  Admin Panel
                </button>
                <button
                  onClick={handleAdminLogout}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors flex items-center gap-1"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('login')}
                className="ml-2 px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <Shield className="w-4 h-4" />
                Admin login
              </button>
            )}
          </nav>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6 text-gray-600" /> : <Menu className="w-6 h-6 text-gray-600" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200/50 animate-fade-in">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setIsMenuOpen(false);
                  }}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-all text-left ${
                    currentPage === item.id
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <button
                onClick={toggleTheme}
                className="px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 flex items-center gap-2"
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {isDarkMode ? 'Light mode' : 'Dark mode'}
              </button>

              {showInstallButton && (
                <button
                  onClick={() => {
                    handleInstall();
                    setIsMenuOpen(false);
                  }}
                  className="px-4 py-3 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Install App
                </button>
              )}

              {studentUser ? (
                <>
                  <div className="px-4 py-2 text-xs text-gray-500 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" /> {studentUser.email}
                  </div>
                  <button
                    onClick={() => {
                      setShowSignOutConfirm(true);
                      setIsMenuOpen(false);
                    }}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Student Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    onNavigate('student-auth');
                    setIsMenuOpen(false);
                  }}
                  className="px-4 py-3 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-2"
                >
                  <GraduationCap className="w-4 h-4" /> Student Sign In
                </button>
              )}

              {isAdmin ? (
                <>
                  <div className="px-4 py-2 text-xs text-gray-500 flex items-center gap-2">
                    <Shield className="w-4 h-4" /> Logged in as {admin?.name}
                  </div>
                  <button
                    onClick={() => {
                      onNavigate('admin');
                      setIsMenuOpen(false);
                    }}
                    className="px-4 py-3 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Admin Panel
                  </button>
                  <button
                    onClick={() => {
                      handleAdminLogout();
                      setIsMenuOpen(false);
                    }}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Admin Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    onNavigate('login');
                    setIsMenuOpen(false);
                  }}
                  className="px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 flex items-center gap-2"
                >
                  <Shield className="w-4 h-4" /> Admin Login
                </button>
              )}
            </nav>
          </div>
        )}
      </div>

      {/* Sign-out confirmation modal */}
      {showSignOutConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Sign out?</h3>
                <p className="text-sm text-gray-500">Are you sure you want to sign out of your account?</p>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button
                onClick={handleStudentSignOut}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
              >
                Yes, sign out
              </button>
              <button
                onClick={() => setShowSignOutConfirm(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
