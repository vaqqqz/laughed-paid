import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Hop as Home, Shield, Play, Trophy, Settings, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

interface LayoutProps {
  children: ReactNode;
}

const navItems = {
  moderator: [
    { path: '/moderator', label: 'Модерация', icon: Shield },
  ],
  streamer: [
    { path: '/streamer', label: 'Шоу', icon: Play },
    { path: '/winners', label: 'Победители', icon: Trophy },
    { path: '/settings', label: 'Настройки', icon: Settings },
  ],
};

export const Layout = ({ children }: LayoutProps) => {
  const { user, userData, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const items = userData?.role ? navItems[userData.role] : [];

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {user && items.length > 0 && (
        <header className="sticky top-0 z-40 bg-[#0F0F0F]/95 backdrop-blur-sm border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-14 sm:h-16">
              <Link to="/" className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-bold text-purple-500">ЗП</span>
                <span className="hidden sm:inline text-sm text-gray-400">Засмеялся — Заплатил</span>
              </Link>

              <nav className="hidden md:flex items-center gap-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 sm:gap-4">
                <Link to="/" className="hidden sm:flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
                  <Home className="w-4 h-4" />
                  Главная
                </Link>
                <div className="hidden sm:block h-6 w-px bg-gray-800" />
                <div className="hidden sm:flex items-center gap-2">
                  <span className="text-sm text-gray-400">{userData?.email}</span>
                  <span className="text-xs px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded">
                    {userData?.role === 'moderator' ? 'Модератор' : 'Стример'}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="hidden sm:flex"
                >
                  <LogOut className="w-4 h-4" />
                </Button>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 text-gray-400 hover:text-white"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-800">
              <div className="px-4 py-4 space-y-4">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800"
                >
                  <Home className="w-5 h-5" />
                  Главная
                </Link>
                <div className="pt-4 border-t border-gray-800">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-400">{userData?.email}</span>
                    <span className="text-xs px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded">
                      {userData?.role === 'moderator' ? 'Модератор' : 'Стример'}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={handleLogout}
                    className="w-full justify-start"
                  >
                    <LogOut className="w-5 h-5 mr-2" />
                    Выйти
                  </Button>
                </div>
              </div>
            </div>
          )}
        </header>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
};
