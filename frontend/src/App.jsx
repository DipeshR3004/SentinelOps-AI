import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Incidents from './pages/Incidents';
import IncidentDetail from './pages/IncidentDetail';
import UploadLogs from './pages/UploadLogs';
import Rules from './pages/Rules';
import ThreatHunting from './pages/ThreatHunting';

function App() {
  return (
    <Router>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8 relative">
          {/* Subtle background glow */}
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[var(--color-neon-cyan)]/10 rounded-full blur-[120px] pointer-events-none"></div>
          
          <div className="relative z-10 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/incidents" element={<Incidents />} />
              <Route path="/incident/:id" element={<IncidentDetail />} />
              <Route path="/upload" element={<UploadLogs />} />
              <Route path="/rules" element={<Rules />} />
              <Route path="/hunting" element={<ThreatHunting />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
