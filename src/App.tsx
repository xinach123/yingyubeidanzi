import { HashRouter, NavLink, Route, Routes } from 'react-router-dom';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import HomePage from './pages/HomePage';
import LearnPage from './pages/LearnPage';
import TestPage from './pages/TestPage';
import StatsPage from './pages/StatsPage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

function AppShell(): JSX.Element {
  const { settings, updateSettings, achievements } = useAppData();

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' });
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <div className="brand">
            <h1>词趣高考</h1>
            <span>趣味背词 · 离线守护 · 本地记忆更安心</span>
          </div>
          <nav className="nav-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              首页
            </NavLink>
            <NavLink to="/learn" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              学习
            </NavLink>
            <NavLink to="/test" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              挑战
            </NavLink>
            <NavLink to="/stats" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              数据
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              设置
            </NavLink>
            <button type="button" className="theme-toggle" onClick={toggleTheme}>
              {settings.theme === 'light' ? '🌙 夜间' : '☀️ 日间'}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/test" element={<TestPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <footer>
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} 词趣高考 · 高考词汇离线特训营</span>
          <span>累计积分：{achievements.points} · 连续学习 {achievements.currentStreak} 天</span>
        </div>
      </footer>
    </div>
  );
}

export default function App(): JSX.Element {
  return (
    <AppDataProvider>
      <HashRouter>
        <AppShell />
      </HashRouter>
    </AppDataProvider>
  );
}
