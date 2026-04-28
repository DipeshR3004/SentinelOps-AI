import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Plus, Play } from 'lucide-react';

const Rules = () => {
  const [rules, setRules] = useState([]);
  const [newRule, setNewRule] = useState({ name: '', condition: '', severity: 'medium' });

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      const response = await axios.get('http://localhost:8000/rules');
      setRules(response.data);
    } catch (error) {
      console.error("Error fetching rules", error);
    }
  };

  const handleCreate = async () => {
    try {
      await axios.post('http://localhost:8000/rules', newRule);
      setNewRule({ name: '', condition: '', severity: 'medium' });
      fetchRules();
    } catch (error) {
      console.error("Error creating rule", error);
    }
  };

  return (
    <div className="space-y-8">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Detection Engineering</h1>
        <p className="text-gray-400">Create, edit, and test detection rules against raw logs.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 glass-panel p-6">
          <h2 className="text-xl font-bold text-white mb-6">Active Rules</h2>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-sm">
                <th className="p-4 font-medium">Rule Name</th>
                <th className="p-4 font-medium">Condition</th>
                <th className="p-4 font-medium">Severity</th>
              </tr>
            </thead>
            <tbody>
              {rules.map(rule => (
                <tr key={rule.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 font-semibold text-white">{rule.name}</td>
                  <td className="p-4 font-mono text-sm text-[var(--color-neon-cyan)]">{rule.condition}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-md ${
                      rule.severity === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 
                      rule.severity === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 
                      'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {rule.severity.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-panel p-6">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-[var(--color-neon-cyan)]" /> Create Rule
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Rule Name</label>
              <input 
                type="text" 
                value={newRule.name}
                onChange={e => setNewRule({...newRule, name: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-[var(--color-neon-cyan)]/50" 
                placeholder="e.g. brute_force"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Condition</label>
              <input 
                type="text" 
                value={newRule.condition}
                onChange={e => setNewRule({...newRule, condition: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-[var(--color-neon-cyan)]/50" 
                placeholder="e.g. failed_login > 5 in 2 minutes"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Severity</label>
              <select 
                value={newRule.severity}
                onChange={e => setNewRule({...newRule, severity: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-[var(--color-neon-cyan)]/50"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <button 
              onClick={handleCreate}
              className="w-full py-2 bg-[var(--color-neon-cyan)]/20 text-[var(--color-neon-cyan)] border border-[var(--color-neon-cyan)]/50 font-semibold rounded-lg hover:bg-[var(--color-neon-cyan)]/30 transition-colors mt-2"
            >
              Add Rule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rules;
