import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShieldAlert, BrainCircuit, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const IncidentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [closing, setClosing] = useState(false);
  const [resolution, setResolution] = useState('');

  useEffect(() => {
    fetchIncident();
  }, [id]);

  const fetchIncident = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/incident/${id}`);
      setData(response.data);
    } catch (error) {
      console.error("Error fetching incident details", error);
    } finally {
      setLoading(false);
    }
  };

  const generateSummary = async () => {
    setGeneratingAi(true);
    try {
      await axios.post(`http://localhost:8000/incident/${id}/summary`);
      await fetchIncident();
    } catch (error) {
      console.error("Error generating AI summary", error);
    } finally {
      setGeneratingAi(false);
    }
  };

  const closeIncident = async () => {
    if (!resolution) return alert("Please provide resolution notes.");
    setClosing(true);
    try {
      await axios.post(`http://localhost:8000/incident/${id}/respond`, { action: resolution });
      navigate('/incidents');
    } catch (error) {
      console.error("Error closing incident", error);
    } finally {
      setClosing(false);
    }
  };

  if (loading) return <div className="text-gray-400">Loading...</div>;
  if (!data) return <div className="text-red-400">Incident not found.</div>;

  const { incident, alerts } = data;

  return (
    <div className="space-y-6 pb-10 max-w-5xl">
      <header className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">{incident.title}</h1>
            <span className={`text-xs px-2 py-1 rounded-md font-bold ${
              incident.severity === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 
              'bg-orange-500/20 text-orange-400 border border-orange-500/30'
            }`}>
              {incident.severity.toUpperCase()}
            </span>
            <span className={`text-xs px-2 py-1 rounded-full border ${
              incident.status === 'Open' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' : 'border-gray-500/30 text-gray-400 bg-gray-500/10'
            }`}>
              {incident.status}
            </span>
          </div>
          <p className="text-gray-400 flex items-center gap-2">
            <Clock className="w-4 h-4" /> Created on {new Date(incident.created_at).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={generateSummary} 
            disabled={generatingAi}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 rounded-lg hover:bg-indigo-500/20 transition-colors disabled:opacity-50"
          >
            <BrainCircuit className="w-4 h-4" />
            {generatingAi ? 'Analyzing...' : 'Generate AI Summary'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {incident.ai_summary && (
            <div className="glass-panel p-6 border-l-4 border-l-[var(--color-neon-cyan)] relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-5">
                <BrainCircuit className="w-32 h-32 text-white" />
              </div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-3">
                <BrainCircuit className="w-5 h-5 text-[var(--color-neon-cyan)]" /> AI Triage Summary
              </h3>
              <p className="text-gray-300 leading-relaxed relative z-10 whitespace-pre-wrap">{incident.ai_summary}</p>
            </div>
          )}

          <div className="glass-panel p-6">
            <h3 className="text-lg font-bold text-white mb-4">Correlated Alerts ({alerts.length})</h3>
            <div className="space-y-3">
              {alerts.map(alert => (
                <div key={alert.id} className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold text-white">{alert.rule_name}</span>
                    <span className="text-xs text-gray-500">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-sm text-gray-400">{alert.description}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">Risk: {alert.risk_score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6">
            <h3 className="text-lg font-bold text-white mb-4">Risk Profile</h3>
            <div className="flex items-center justify-center p-8 relative">
              <svg viewBox="0 0 36 36" className="w-32 h-32 drop-shadow-xl">
                <path
                  className="text-gray-800"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  className={incident.risk_score > 80 ? 'text-red-500' : 'text-orange-500'}
                  strokeDasharray={`${incident.risk_score}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-white">{incident.risk_score.toFixed(0)}</span>
                <span className="text-xs text-gray-400">Score</span>
              </div>
            </div>
          </div>

          {incident.status === 'Open' && (
            <div className="glass-panel p-6 border border-emerald-500/20">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-400" /> Resolution Actions
              </h3>
              <textarea 
                className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-sm text-white mb-4 focus:outline-none focus:border-[var(--color-neon-cyan)]/50 transition-colors min-h-[100px]"
                placeholder="Enter resolution notes..."
                value={resolution}
                onChange={e => setResolution(e.target.value)}
              ></textarea>
              <button 
                onClick={closeIncident}
                disabled={closing}
                className="w-full py-2 bg-emerald-500 text-white font-semibold rounded-lg hover:bg-emerald-600 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50"
              >
                {closing ? 'Closing...' : 'Close Incident'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IncidentDetail;
