import { NavLink, Route, Routes } from 'react-router-dom';
import PlotsPage from './pages/PlotsPage';
import PlotDetailPage from './pages/PlotDetailPage';
import PlanPage from './pages/PlanPage';
import CropsPage from './pages/CropsPage';

export default function App() {
  return (
    <>
      <header className="navbar">
        <span className="brand">🌱 SoilPlan</span>
        <nav>
          <NavLink to="/" end>Plots</NavLink>
          <NavLink to="/crops">Crops</NavLink>
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<PlotsPage />} />
          <Route path="/plots/:plotId" element={<PlotDetailPage />} />
          <Route path="/plans/:planId" element={<PlanPage />} />
          <Route path="/crops" element={<CropsPage />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>

      <footer className="footer">
        Estimates only. Please confirm with your local agriculture officer.
      </footer>
    </>
  );
}