import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import BroadcastOverlay from './components/common/BroadcastOverlay';
import LandingPage from './pages/LandingPage';
import SeasonsPage from './pages/SeasonsPage';
import SeasonDetailPage from './pages/SeasonDetailPage';
import WeekDetailPage from './pages/WeekDetailPage';
import LeaderboardPage from './pages/LeaderboardPage';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageSeasons from './pages/admin/ManageSeasons';
import ManageWeeks from './pages/admin/ManageWeeks';
import ManageMatches from './pages/admin/ManageMatches';
import ManageTeams from './pages/admin/ManageTeams';

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      <BroadcastOverlay />
      {!isAdmin && <Navbar />}
      <Routes>
        {/* Public / Audience routes */}
        <Route path="/" element={<><LandingPage /><Footer /></>} />
        <Route path="/seasons" element={<><SeasonsPage /><Footer /></>} />
        <Route path="/seasons/:id" element={<><SeasonDetailPage /><Footer /></>} />
        <Route path="/weeks/:id" element={<><WeekDetailPage /><Footer /></>} />
        <Route path="/leaderboard" element={<><LeaderboardPage /><Footer /></>} />

        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="seasons" element={<ManageSeasons />} />
          <Route path="weeks" element={<ManageWeeks />} />
          <Route path="matches" element={<ManageMatches />} />
          <Route path="teams" element={<ManageTeams />} />
        </Route>
      </Routes>
    </>
  );
}
