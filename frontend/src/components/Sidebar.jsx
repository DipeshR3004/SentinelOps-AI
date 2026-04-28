import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShieldAlert, UploadCloud, Settings, Search, Sliders } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: ShieldAlert, label: 'Incidents', path: '/incidents' },
    { icon: UploadCloud, label: 'Ingestion Engine', path: '/upload' },
    { icon: Search, label: 'Threat Hunting', path: '/hunting' },
    { icon: Sliders, label: 'Detection Rules', path: '/rules' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <div className="w-64 glass-panel border-l-0 border-y-0 rounded-none flex flex-col p-6">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-8 h-8 rounded bg-gradient-to-br from-[var(--color-neon-cyan)] to-[var(--color-neon-teal)] flex items-center justify-center">
          <ShieldAlert className="w-5 h-5 text-black" />
        </div>
        <h1 className="text-xl font-bold tracking-wider text-white">
          Sentinel<span className="text-gradient">Ops</span> AI
        </h1>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                isActive
                  ? 'bg-[var(--color-neon-cyan)]/10 text-[var(--color-neon-cyan)] border border-[var(--color-neon-cyan)]/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="p-4 rounded-xl bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20">
          <p className="text-xs text-red-400 font-semibold mb-1">System Status</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-sm text-white">3 Critical Alerts</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
