import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, FileJson, CheckCircle } from 'lucide-react';

const UploadLogs = () => {
  const [logsText, setLogsText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  const handleUpload = async () => {
    if (!logsText.trim()) return alert("Please enter logs.");
    
    setUploading(true);
    setResult(null);
    
    // Split by line and remove empty lines
    const raw_logs = logsText.split('\n').filter(line => line.trim() !== '');
    
    try {
      const response = await axios.post('http://localhost:8000/logs/upload', { raw_logs });
      setResult(response.data);
      setLogsText('');
    } catch (error) {
      console.error("Error uploading logs", error);
      alert("Failed to upload logs.");
    } finally {
      setUploading(false);
    }
  };

  const loadSampleLogs = () => {
    setLogsText(
      "May 10 14:32:01 server sshd[123]: Failed login for root from 192.168.1.100\n" +
      "May 10 14:32:05 server sshd[123]: Failed login for admin from 192.168.1.100\n" +
      "May 10 14:35:10 web nginx: 10.0.0.5 - - [10/May/2026:14:35:10 +0000] \"GET /login.php?user=admin' OR '1'='1\" 200\n" +
      "May 10 14:40:00 client powershell.exe -enc JABzAD0ATgBlAHcALQBPAGIAagBlAGMAdAAgAEkATwAuAE0AZQBtAG8AcgB5AFMAdAByAGUAYQBtACgAWwBDAG8AbgB2AGUAcgB0AF0AOgA6AEYAcgBvAG0AQgBhAHMAZQA2ADQAUwB0AHIAaQBuAGcAKAAiAEgA... \n" +
      "May 10 14:45:00 firewall ids: Nmap scan detected from 192.168.1.50 to 10.0.0.10 ports 22,80,443"
    );
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Log Ingestion Engine</h1>
        <p className="text-gray-400">Stream or manually upload raw security logs for AI parsing and correlation.</p>
      </header>

      <div className="glass-panel p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileJson className="w-5 h-5 text-[var(--color-neon-cyan)]" /> Input Raw Logs
          </h2>
          <button 
            onClick={loadSampleLogs}
            className="text-xs text-[var(--color-neon-cyan)] hover:text-white transition-colors underline decoration-dotted"
          >
            Load Threat Samples
          </button>
        </div>

        <textarea
          className="w-full h-64 bg-black/50 border border-white/10 rounded-xl p-4 text-gray-300 font-mono text-sm focus:outline-none focus:border-[var(--color-neon-cyan)]/50 transition-colors custom-scrollbar mb-6"
          placeholder="Paste log lines here... One per line."
          value={logsText}
          onChange={(e) => setLogsText(e.target.value)}
        ></textarea>

        <button 
          onClick={handleUpload}
          disabled={uploading}
          className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[var(--color-neon-cyan)] to-[var(--color-neon-teal)] text-black font-bold rounded-xl hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(102,252,241,0.3)] disabled:opacity-50"
        >
          {uploading ? 'Processing...' : (
            <>
              <UploadCloud className="w-5 h-5" /> Analyze Logs
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="glass-panel p-6 border border-emerald-500/20 bg-emerald-500/5">
          <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-400" /> Ingestion Complete
          </h3>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-black/30 p-4 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">Logs Processed</p>
              <p className="text-2xl font-bold text-white">{result.processed}</p>
            </div>
            <div className="bg-black/30 p-4 rounded-lg border border-orange-500/20">
              <p className="text-xs text-orange-400/80 mb-1">Alerts Generated</p>
              <p className="text-2xl font-bold text-orange-400">{result.alerts_generated}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadLogs;
