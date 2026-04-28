import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ShieldAlert, ArrowRight, BrainCircuit } from 'lucide-react';

const Incidents = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const response = await axios.get('http://localhost:8000/incidents');
        setIncidents(response.data);
      } catch (error) {
        console.error("Error fetching incidents", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchIncidents();
  }, []);

  return (
    <div className="space-y-8 pb-10">
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Active Incidents</h1>
          <p className="text-gray-400">Correlated alerts requiring analyst triage.</p>
        </div>
        <div className="flex gap-2">
          <span className="px-4 py-2 bg-white/5 rounded-lg text-sm font-medium border border-white/10 text-gray-300">
            Total: {incidents.length}
          </span>
        </div>
      </header>

      <div className="glass-panel overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="p-10 text-center text-gray-400 flex flex-col items-center">
            <ShieldAlert className="w-12 h-12 mb-4 opacity-50" />
            <p>No active incidents found.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-sm">
                <th className="p-4 font-medium">ID</th>
                <th className="p-4 font-medium">Title</th>
                <th className="p-4 font-medium">Severity</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Risk Score</th>
                <th className="p-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr key={incident.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="p-4 text-gray-400 font-mono text-sm">#{incident.id}</td>
                  <td className="p-4">
                    <div className="font-semibold text-white mb-1 flex items-center gap-2">
                      {incident.title}
                      {incident.ai_summary && <BrainCircuit className="w-4 h-4 text-[var(--color-neon-cyan)]" title="AI Summarized" />}
                    </div>
                    <div className="text-xs text-gray-500 truncate max-w-md">{incident.description}</div>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-md ${
                      incident.severity === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 
                      incident.severity === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 
                      'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {incident.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      incident.status === 'Open' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {incident.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${incident.risk_score > 80 ? 'bg-red-500' : incident.risk_score > 50 ? 'bg-orange-500' : 'bg-yellow-500'}`} 
                          style={{ width: `${Math.min(incident.risk_score, 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-300">{incident.risk_score.toFixed(0)}</span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <Link to={`/incident/${incident.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-[var(--color-neon-cyan)]/20 text-gray-400 hover:text-[var(--color-neon-cyan)] transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Incidents;
