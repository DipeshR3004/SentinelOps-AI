import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, BrainCircuit, Terminal } from 'lucide-react';

const ThreatHunting = () => {
  const [logs, setLogs] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await axios.get('http://localhost:8000/logs');
      setLogs(response.data);
    } catch (error) {
      console.error("Error fetching logs", error);
    }
  };

  const filteredLogs = logs.filter(log => 
    log.raw.toLowerCase().includes(query.toLowerCase()) ||
    (log.action && log.action.toLowerCase().includes(query.toLowerCase())) ||
    (log.ip && log.ip.includes(query))
  );

  return (
    <div className="space-y-8">
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Threat Hunting</h1>
          <p className="text-gray-400">Search through raw logs and query indicators of compromise.</p>
        </div>
      </header>

      <div className="glass-panel p-6">
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by IP, Action, or raw text..." 
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[var(--color-neon-cyan)]/50 transition-colors"
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 font-semibold rounded-lg hover:bg-indigo-500/20 transition-colors">
            <BrainCircuit className="w-5 h-5" /> AI Query Helper
          </button>
        </div>

        <div className="bg-[#0b0c10] border border-white/10 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 p-3 border-b border-white/10 bg-white/5">
            <Terminal className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400 font-mono">Log Store Query Results ({filteredLogs.length})</span>
          </div>
          <div className="p-4 h-[500px] overflow-y-auto custom-scrollbar font-mono text-sm space-y-2">
            {filteredLogs.length === 0 ? (
              <div className="text-gray-500 text-center mt-10">No logs found matching your query.</div>
            ) : (
              filteredLogs.map(log => (
                <div key={log.id} className="p-2 hover:bg-white/5 rounded border border-transparent hover:border-white/10 transition-colors break-words">
                  <span className="text-gray-500">[{new Date(log.timestamp).toISOString()}]</span>{' '}
                  {log.ip && <span className="text-[var(--color-neon-cyan)]">{log.ip}</span>}{' '}
                  {log.user && <span className="text-orange-400">user:{log.user}</span>}{' '}
                  {log.action && <span className="text-emerald-400">action:{log.action}</span>}{' '}
                  <span className="text-gray-300">{log.raw}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThreatHunting;
