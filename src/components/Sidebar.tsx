import React from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarDays,
  UserCheck,
  ClipboardList,
  Activity,
  FileText,
  Clock,
  BarChart3,
  Sparkles,
  Settings,
} from 'lucide-react';
import { ActiveUser } from '../types';

export type NavView =
  | 'overview'
  | 'patients'
  | 'appointments'
  | 'calendar'
  | 'dentists'
  | 'visits'
  | 'treatments'
  | 'prescriptions'
  | 'followups'
  | 'analytics'
  | 'ai-assistant'
  | 'settings'
  | 'profile';

interface SidebarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  onOpenQuickReport?: () => void;
  pendingRecallsCount?: number;
  currentUser?: ActiveUser | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onOpenQuickReport,
  pendingRecallsCount = 0,
  currentUser,
}) => {
  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'dentists', label: 'Dentists', icon: UserCheck },
    { id: 'visits', label: 'Visits', icon: ClipboardList },
    { id: 'treatments', label: 'Treatments', icon: Activity },
    { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
    {
      id: 'followups',
      label: 'Follow-ups',
      icon: Clock,
      badge: pendingRecallsCount > 0 ? pendingRecallsCount : undefined,
    },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <aside
      id="app-sidebar"
      className="w-18 md:w-20 bg-white border-r border-slate-200/80 flex flex-col items-center py-5 shrink-0 z-40 select-none transition-all"
      style={{ minHeight: '100vh' }}
    >
      {/* Top Icon: Quick Report */}
      <div className="mb-7 relative group">
        <button
          onClick={() => {
            if (onOpenQuickReport) {
              onOpenQuickReport();
            }
          }}
          className="h-11 w-11 rounded-2xl bg-sky-100/80 hover:bg-sky-200 text-sky-600 flex items-center justify-center shadow-xs transition-all cursor-pointer group active:scale-95"
          title="Quick Report"
          aria-label="Quick Report"
        >
          <Sparkles className="w-5 h-5 text-sky-600 group-hover:scale-110 transition-transform" />
        </button>

        {/* Accessible hover tooltip */}
        <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 text-white text-xs font-semibold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-lg">
          Quick Report
        </div>
      </div>

      {/* Main Navigation Stack */}
      <nav className="flex-1 flex flex-col items-center space-y-2 w-full px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <div key={item.id} className="relative group w-full flex justify-center">
              <button
                onClick={() => onNavigate(item.id as NavView)}
                className={`h-11 w-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer relative ${
                  isActive
                    ? 'bg-sky-50 text-sky-600 shadow-xs ring-1 ring-sky-200'
                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                }`}
                aria-label={item.label}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-sky-600' : 'text-slate-500'}`} />

                {/* Badge for follow-up recalls if applicable */}
                {item.badge !== undefined && (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                )}
              </button>

              {/* Tooltip on hover */}
              <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 text-white text-xs font-semibold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-lg flex items-center space-x-1">
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="bg-rose-500 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                    {item.badge}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Secondary Bottom Controls: AI Assistant, Settings & User Avatar */}
      <div className="pt-4 border-t border-slate-100 flex flex-col items-center space-y-3 w-full px-2">
        {/* AI Assistant Button */}
        <div className="relative group flex justify-center w-full">
          <button
            onClick={() => onNavigate('ai-assistant')}
            className={`h-10 w-10 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
              currentView === 'ai-assistant'
                ? 'bg-purple-50 text-purple-600 ring-1 ring-purple-200'
                : 'text-slate-400 hover:text-purple-600 hover:bg-purple-50/50'
            }`}
            title="Clinical AI Assistant"
          >
            <Sparkles className="w-4 h-4" />
          </button>
          <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 text-white text-xs font-semibold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-lg">
            Clinical AI Assistant
          </div>
        </div>

        {/* Settings Button */}
        <div className="relative group flex justify-center w-full">
          <button
            onClick={() => onNavigate('settings')}
            className={`h-10 w-10 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
              currentView === 'settings'
                ? 'bg-slate-100 text-slate-800 ring-1 ring-slate-300'
                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
            }`}
            title="Clinic Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 text-white text-xs font-semibold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-lg">
            Clinic Settings
          </div>
        </div>

        {/* User Profile Avatar with Online Indicator */}
        <div
          onClick={() => onNavigate('profile')}
          className="pt-2 relative group cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label={`${currentUser?.name || 'Dr. Aris Thorne'} Profile`}
        >
          <div className="relative">
            <div className="h-10 w-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 overflow-hidden shadow-xs hover:ring-2 hover:ring-sky-400 transition-all">
              <span className="text-sky-700">{currentUser?.initials || 'AT'}</span>
            </div>
            {/* Green Online Dot */}
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>

          <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 text-white text-xs font-semibold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-lg">
            {currentUser?.name || 'Dr. Aris Thorne'} (Online)
          </div>
        </div>
      </div>
    </aside>
  );
};
