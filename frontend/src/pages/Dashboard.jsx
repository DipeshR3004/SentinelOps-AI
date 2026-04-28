import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, AlertTriangle, Skull, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({ totalAlerts: 0, criticalIncidents: 0, highRisk: 0 });
  const [alerts, setAlerts] = useState([]);
  
  // Mock data for chart
  const chartData = [
    { name: '00:00', alerts: 4 },
    { name: '04:00', alerts: 7 },
    { name: '08:00', alerts: 12 },
    { name: '12:00', alerts: 8 },
    { name: '16:00', alerts: 25 },
    { name: '20:00', alerts: 14 },
    { name: '24:00', alerts: 5 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:8000/alerts');
        setAlerts(response.data.slice(0, 5)); // Last 5 alerts
        
        // Compute stats
        const critical = response.data.filter(a => a.severity === 'critical').length;
        const high = response.data.filter(a => a.severity === 'high').length;
        
        setStats({
          totalAlerts: response.data.length,
          criticalIncidents: critical,
          highRisk: high
        });
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      }
    };
    
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ icon: Icon, label, value, colorClass }) => (
    <div className="glass-panel p-6 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
      <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full blur-3xl -mr-10 -mt-10 ${colorClass.split(' ')[0]}`}></div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-400 font-medium">{label}</h3>
        <div className={`p-2 rounded-lg ${colorClass} bg-opacity-20`}>
          <Icon className={`w-6 h-6`} />
        </div>
      </div>
      <p className="text-4xl font-bold text-white">{value}</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-10">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">SOC Overview</h1>
        <p className="text-gray-400">Real-time threat monitoring and incident analysis.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Activity} label="Total Alerts" value={stats.totalAlerts} colorClass="text-[var(--color-neon-cyan)] bg-[var(--color-neon-cyan)]" />
        <StatCard icon={Skull} label="Critical Incidents" value={stats.criticalIncidents} colorClass="text-red-500 bg-red-500" />
        <StatCard icon={AlertTriangle} label="High Risk" value={stats.highRisk} colorClass="text-orange-500 bg-orange-500" />
        <StatCard icon={ShieldCheck} label="System Health" value="98%" colorClass="text-emerald-500 bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel p-6">
          <h2 className="text-xl font-bold text-white mb-6">Alert Volume (24h)</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-neon-cyan)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--color-neon-cyan)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="name" stroke="#888" tickLine={false} axisLine={false} />
                <YAxis stroke="#888" tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(11, 12, 16, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--color-neon-cyan)' }}
                />
                <Area type="monotone" dataKey="alerts" stroke="var(--color-neon-cyan)" strokeWidth={3} fillOpacity={1} fill="url(#colorAlerts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col">
          <h2 className="text-xl font-bold text-white mb-6">Recent Alerts</h2>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            {alerts.length === 0 ? (
              <p className="text-gray-400 text-center mt-10">No alerts found</p>
            ) : (
              alerts.map(alert => (
                <div key={alert.id} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-[var(--color-neon-cyan)]/30 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-white text-sm">{alert.rule_name}</span>
                    <span className={`text-xs px-2 py-1 rounded-md ${
                      alert.severity === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 
                      alert.severity === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 
                      'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 truncate">{alert.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
