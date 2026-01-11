import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  LayoutDashboard, CalendarDays, ListTodo, Users, 
  BarChart3, FileText, Settings, Bell
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, page: 'Dashboard' },
  { name: 'Calendar', icon: CalendarDays, page: 'Calendar' },
  { name: 'Activities', icon: ListTodo, page: 'Activities' },
  { name: 'People', icon: Users, page: 'People' },
  { name: 'Logs', icon: FileText, page: 'Logs' },
  { name: 'Stats', icon: BarChart3, page: 'Stats' },
  { name: 'Settings', icon: Settings, page: 'Settings' },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 bg-black border-b border-slate-800 z-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-sm text-white tracking-tight font-mono">NUDNIK</span>
            <span className="text-slate-600 text-xs font-mono">נודניק</span>
          </div>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-black border-r border-slate-800 flex-col z-50">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-800 flex items-center justify-center border border-slate-700">
              <Bell className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-white tracking-tight">NUDNIK</h1>
              <p className="text-xs text-slate-600 font-mono">נודניק</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-0.5">
          {navItems.map((item) => {
            const isActive = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex items-center gap-3 px-4 py-2.5 transition-all font-mono text-sm ${
                  isActive 
                    ? 'bg-slate-800 text-cyan-400 border-l-2 border-cyan-400' 
                    : 'text-slate-500 hover:bg-slate-900 hover:text-slate-300 border-l-2 border-transparent'
                }`}
              >
                <item.icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : ''}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="p-3 bg-slate-900 border border-slate-800">
            <p className="text-xs text-slate-500 font-mono mb-1">SYSTEM</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              WhatsApp integration required for automated notifications
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-black border-t border-slate-800 z-50 px-2 pb-safe">
        <div className="flex justify-around py-2">
          {navItems.slice(0, 5).map((item) => {
            const isActive = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex flex-col items-center py-2 px-3 ${
                  isActive 
                    ? 'text-cyan-400' 
                    : 'text-slate-600'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="text-xs mt-1 font-mono">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="md:ml-64 pt-16 md:pt-0 pb-20 md:pb-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}