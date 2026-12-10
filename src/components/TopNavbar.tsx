import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Bell,
  Search,
  ChevronLeft,
  Sparkles,
  X,
  User,
  Users,
  Calendar,
  Clock,
  Settings,
  LogOut,
  ChevronDown,
  AlertCircle,
  ArrowUpRight,
  UserCheck,
  Stethoscope,
  Activity,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import { Patient, Appointment, Dentist, Followup, ActiveUser } from '../types';
import { UserProfileModal } from './UserProfileModal';

interface TopNavbarProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; action?: () => void }[];
  onBack?: () => void;
  tabs?: { id: string; label: string; count?: number }[];
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  pendingRecallsCount?: number;
  onOpenNotifications?: () => void;
  onExportReport?: () => void; // Deprecated - replaced with cleaner layout
  searchQuery?: string;
  onSearchChange?: (val: string) => void;

  // Real clinical data for interactive search and notifications
  patients?: Patient[];
  appointments?: Appointment[];
  dentists?: Dentist[];
  followups?: Followup[];

  // Interactive navigation callbacks
  onSelectPatient?: (patient: Patient) => void;
  onSelectAppointment?: (appointment: Appointment) => void;
  onSelectDentist?: (dentist: Dentist) => void;
  onOpenProfile?: () => void;
  onOpenTeam?: () => void;
  onOpenSettings?: () => void;
  onOpenAiModal?: () => void;
  onNavigateRecalls?: () => void;
  onNavigateSchedule?: () => void;
  onOpenAddPatient?: () => void;
  currentUser?: ActiveUser | null;
  onSignOut?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  title,
  subtitle,
  breadcrumbs,
  onBack,
  tabs,
  activeTabId,
  onTabChange,
  pendingRecallsCount = 0,
  onOpenNotifications,
  searchQuery,
  onSearchChange,
  patients = [],
  appointments = [],
  dentists = [],
  followups = [],
  onSelectPatient,
  onSelectAppointment,
  onSelectDentist,
  onOpenProfile,
  onOpenTeam,
  onOpenSettings,
  onOpenAiModal,
  onNavigateRecalls,
  onNavigateSchedule,
  onOpenAddPatient,
  currentUser,
  onSignOut,
}) => {
  // Local search state if not fully driven by parent
  const [internalQuery, setInternalQuery] = useState('');
  const query = searchQuery !== undefined ? searchQuery : internalQuery;
  const setQuery = (val: string) => {
    if (onSearchChange) onSearchChange(val);
    else setInternalQuery(val);
  };

  // Dropdown states
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Refs for click-outside detection
  const searchRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdowns on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setIsSearchOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsNotificationsOpen(false);
        setIsProfileOpen(false);
        return;
      }

      const target = event.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      } else if (event.key === '/' && !isTypingField) {
        event.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Filtered search results across Patients, Appointments, and Dentists
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { patients: [], appointments: [], dentists: [], total: 0 };

    // 1. Matching Patients (by name, ID code, phone, email)
    const matchedPatients = patients.filter((p) => {
      const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
      return (
        fullName.includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      );
    }).slice(0, 4);

    // 2. Matching Appointments (by patient name, procedure type, reason, date/time)
    const matchedAppointments = appointments.filter((a) => {
      const p = patients.find((pat) => pat.id === a.patientId);
      const patientName = p ? `${p.firstName} ${p.lastName}`.toLowerCase() : '';
      return (
        patientName.includes(q) ||
        a.type.toLowerCase().includes(q) ||
        a.reason.toLowerCase().includes(q) ||
        a.time.toLowerCase().includes(q) ||
        a.date.toLowerCase().includes(q) ||
        a.status.toLowerCase().includes(q)
      );
    }).slice(0, 3);

    // 3. Matching Dentists (by name, specialization)
    const matchedDentists = dentists.filter((d) => {
      return (
        d.name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q)
      );
    }).slice(0, 3);

    const total = matchedPatients.length + matchedAppointments.length + matchedDentists.length;
    return {
      patients: matchedPatients,
      appointments: matchedAppointments,
      dentists: matchedDentists,
      total,
    };
  }, [query, patients, appointments, dentists]);

  // Handle clicking a patient search result
  const handlePatientClick = (patient: Patient) => {
    setIsSearchOpen(false);
    setQuery('');
    if (onSelectPatient) {
      onSelectPatient(patient);
    }
  };

  // Handle clicking an appointment search result
  const handleAppointmentClick = (appointment: Appointment) => {
    setIsSearchOpen(false);
    setQuery('');
    if (onSelectAppointment) {
      onSelectAppointment(appointment);
    } else if (onNavigateSchedule) {
      onNavigateSchedule();
    }
  };

  // Handle clicking a dentist search result
  const handleDentistClick = (dentist: Dentist) => {
    setIsSearchOpen(false);
    setQuery('');
    if (onSelectDentist) {
      onSelectDentist(dentist);
    } else if (onTabChange) {
      onTabChange('dentists');
    }
  };

  // Quick overdue followups list for notifications dropdown
  const overdueItems = useMemo(() => {
    const todayMs = new Date('2026-09-11').getTime();
    return followups
      .filter((f) => f.status === 'Pending' || f.status === 'Contacted')
      .filter((f) => new Date(f.followupDate).getTime() < todayMs)
      .slice(0, 3);
  }, [followups]);

  return (
    <header className="w-full min-w-0 bg-white border-b border-slate-200/80 sticky top-0 z-30 transition-all shadow-xs box-border">
      <div className="w-full flex items-center justify-between gap-4 px-6 py-3.5 min-w-0">
        {/* ======================================================== */}
        {/* LEFT GROUP: Blue Icon + Title + Breadcrumb               */}
        {/* ======================================================== */}
        <div className="flex items-center gap-3 min-w-0">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="h-9 w-9 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer shrink-0"
              title="Return to previous view"
              aria-label="Back"
            >
              <ChevronLeft className="w-4.5 h-4.5" />
            </button>
          ) : (
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-sky-600 to-sky-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
          )}

          <div className="min-w-0">
            <h1
              className="text-sm sm:text-base font-bold text-slate-900 tracking-tight leading-tight truncate"
              title={title}
            >
              {title}
            </h1>

            <div className="text-[11px] text-slate-400 font-medium leading-none mt-0.5 truncate">
              {breadcrumbs && breadcrumbs.length > 0 ? (
                <div className="flex items-center gap-1.5 truncate">
                  {breadcrumbs.map((b, i) => (
                    <React.Fragment key={i}>
                      {b.action ? (
                        <button
                          type="button"
                          onClick={b.action}
                          className="hover:text-sky-600 transition-colors cursor-pointer truncate"
                        >
                          {b.label}
                        </button>
                      ) : (
                        <span className={`truncate ${i === breadcrumbs.length - 1 ? 'text-slate-600 font-semibold' : ''}`}>
                          {b.label}
                        </span>
                      )}
                      {i < breadcrumbs.length - 1 && <span className="text-slate-300 shrink-0">/</span>}
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <span className="truncate">{subtitle || 'Dashboard / DentalCare Pro'}</span>
              )}
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* RIGHT GROUP: Unified Action & Profile Cluster            */}
        {/* ======================================================== */}
        <div className="flex items-center gap-3 shrink-0">
          {/* GLOBAL SEARCH BAR */}
          <div ref={searchRef} className="relative w-48 sm:w-64 lg:w-72 shrink-0">
            <div className="flex items-center gap-2 w-full rounded-full bg-slate-50 border border-slate-200/80 px-3 py-1.5 focus-within:bg-white focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100/80 transition-all">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="Search patients, appointments..."
                className="text-xs bg-transparent text-slate-800 placeholder:text-slate-400 w-full min-w-0 outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setIsSearchOpen(false);
                    searchInputRef.current?.focus();
                  }}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 rounded-full hover:bg-slate-200/60 shrink-0"
                  title="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full bg-white border border-slate-200/80 text-[10px] font-semibold text-slate-400 leading-none shrink-0 pointer-events-none">
                  ⌘K
                </kbd>
              )}
            </div>

          {/* SEARCH RESULTS FLOATING DROPDOWN */}
            {isSearchOpen && query.trim().length > 0 && (
              <div className="absolute right-0 sm:left-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200/90 shadow-xl z-50 overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-100">
                {searchResults.total > 0 ? (
                  <div className="max-h-88 overflow-y-auto divide-y divide-slate-100">
                    {/* PATIENTS GROUP */}
                    {searchResults.patients.length > 0 && (
                      <div className="p-2">
                        <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Patients ({searchResults.patients.length})
                        </div>
                        <div className="space-y-0.5">
                          {searchResults.patients.map((p) => (
                            <div
                              key={p.id}
                              onClick={() => handlePatientClick(p)}
                              className="px-2.5 py-2 rounded-xl hover:bg-sky-50/70 text-slate-700 transition-colors cursor-pointer flex items-center justify-between group"
                            >
                              <div className="flex items-center space-x-2.5">
                                <div className="h-7 w-7 rounded-lg bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-xs">
                                  {p.firstName?.[0] || ''}{p.lastName?.[0] || ''}
                                </div>
                                <div>
                                  <div className="font-semibold text-slate-900 group-hover:text-sky-700">
                                    {p.firstName} {p.lastName}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {p.phone} • {p.bloodGroup || '—'}
                                  </div>
                                </div>
                              </div>
                              <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[10px] font-medium">
                                {p.code}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* APPOINTMENTS GROUP */}
                    {searchResults.appointments.length > 0 && (
                      <div className="p-2">
                        <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Appointments ({searchResults.appointments.length})
                        </div>
                        <div className="space-y-0.5">
                          {searchResults.appointments.map((a) => {
                            const p = patients.find((pat) => pat.id === a.patientId);
                            const patientName = p ? `${p.firstName} ${p.lastName}` : `Patient #${a.patientId}`;
                            return (
                              <div
                                key={a.id}
                                onClick={() => handleAppointmentClick(a)}
                                className="px-2.5 py-2 rounded-xl hover:bg-sky-50/70 text-slate-700 transition-colors cursor-pointer flex items-center justify-between group"
                              >
                                <div>
                                  <div className="font-semibold text-slate-900 group-hover:text-sky-700">
                                    {patientName} – {a.date === '2026-09-11' ? 'Today' : a.date}, {a.time}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {a.type} • {a.reason}
                                  </div>
                                </div>
                                <span
                                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                                    a.status === 'Confirmed'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : a.status === 'Completed'
                                      ? 'bg-blue-50 text-blue-700'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {a.status}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* DENTISTS GROUP */}
                    {searchResults.dentists.length > 0 && (
                      <div className="p-2">
                        <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Dentists & Specialists ({searchResults.dentists.length})
                        </div>
                        <div className="space-y-0.5">
                          {searchResults.dentists.map((d) => (
                            <div
                              key={d.id}
                              onClick={() => handleDentistClick(d)}
                              className="px-2.5 py-2 rounded-xl hover:bg-sky-50/70 text-slate-700 transition-colors cursor-pointer flex items-center justify-between group"
                            >
                              <div className="flex items-center space-x-2.5">
                                <div className="h-7 w-7 rounded-lg bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">
                                  {d.name.replace('Dr. ', '').split(' ').map((n) => n[0]).join('')}
                                </div>
                                <div>
                                  <div className="font-semibold text-slate-900 group-hover:text-sky-700">
                                    {d.name}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {d.specialization}
                                  </div>
                                </div>
                              </div>
                              <span className="text-[10px] font-semibold text-sky-600 group-hover:underline">
                                View Roster
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 text-center text-slate-400">
                    <Search className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    <p className="font-medium text-slate-600">No matching records found</p>
                    <p className="text-[11px] mt-0.5">
                      Try searching by patient name, ID (e.g. PT-1001), appointment, or doctor.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* PRIMARY ACTION */}
          {onOpenAddPatient && (
            <button
              type="button"
              onClick={onOpenAddPatient}
              className="rounded-full bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              <span>+ New Patient</span>
            </button>
          )}

          {/* NOTIFICATION BELL WITH DROPDOWN */}
          <div ref={notificationsRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen);
                setIsProfileOpen(false);
              }}
              className="h-9 w-9 rounded-full border border-slate-200/80 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors shadow-2xs relative cursor-pointer"
              title="Clinical Alerts & Recalls"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {pendingRecallsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            {/* NOTIFICATIONS DROPDOWN */}
            {isNotificationsOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-slate-200/90 shadow-xl z-50 overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-100">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <span className="font-bold text-slate-900 text-xs">Notifications</span>
                  {pendingRecallsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/60">
                      {pendingRecallsCount} Overdue Recalls
                    </span>
                  )}
                </div>

                <div className="p-2 space-y-1 divide-y divide-slate-100">
                  {/* Automated AI Alert Banner */}
                  <div
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      if (onOpenAiModal) onOpenAiModal();
                    }}
                    className="p-2.5 rounded-xl bg-sky-50/60 hover:bg-sky-50 border border-sky-100 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center space-x-2 text-sky-900 font-bold text-[11px]">
                      <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                      <span>Clinical AI Daily Audit</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                      Automated audit identified {pendingRecallsCount} recall alerts and checked today's chairside bookings.
                    </p>
                  </div>

                  {/* Overdue Items list */}
                  {overdueItems.length > 0 ? (
                    <div className="pt-2 space-y-1">
                      <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Urgent Patient Recalls
                      </div>
                      {overdueItems.map((recall) => {
                        const patient = patients.find((p) => p.id === recall.patientId);
                        return (
                          <div
                            key={recall.id}
                            onClick={() => {
                              setIsNotificationsOpen(false);
                              if (patient && onSelectPatient) {
                                onSelectPatient(patient);
                              } else if (onNavigateRecalls) {
                                onNavigateRecalls();
                              }
                            }}
                            className="p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors"
                          >
                            <div className="flex items-center justify-between font-semibold text-slate-800">
                              <span>{patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${recall.patientId}`}</span>
                              <span className="text-[10px] font-bold text-rose-600">Overdue</span>
                            </div>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">{recall.reason}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-slate-400">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
                      <p>All clinical recalls are up to date.</p>
                    </div>
                  )}
                </div>

                <div className="px-3 py-2 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      if (onNavigateRecalls) onNavigateRecalls();
                    }}
                    className="text-[11px] font-bold text-sky-600 hover:text-sky-700 cursor-pointer"
                  >
                    View All Recalls ➔
                  </button>
                  <button
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      if (onOpenAiModal) onOpenAiModal();
                    }}
                    className="text-[11px] font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    AI Assistant
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* VERTICAL DIVIDER */}
          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block shrink-0" aria-hidden="true" />

          {/* DOCTOR PROFILE PILL WITH DROPDOWN */}
          <div ref={profileRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsNotificationsOpen(false);
              }}
              className="flex items-center gap-2.5 pl-1 pr-2.5 py-1 rounded-full hover:bg-slate-50 border border-transparent hover:border-slate-200/80 transition-all cursor-pointer group shrink-0 whitespace-nowrap"
              aria-label="User Profile"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-2xs shrink-0">
                {currentUser?.initials || 'AT'}
              </div>
              <div className="text-left hidden sm:block shrink-0 whitespace-nowrap">
                <p className="text-xs font-bold text-slate-900 leading-tight group-hover:text-sky-700 transition-colors whitespace-nowrap">
                  {currentUser?.name || 'Dr. Aris Thorne'}
                </p>
                <p className="text-[10px] text-slate-400 font-medium whitespace-nowrap hidden md:block">
                  {currentUser?.role || 'Clinic Administrator'}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform hidden sm:block shrink-0" />
            </button>

            {/* USER PROFILE DROPDOWN */}
            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl border border-slate-200/90 shadow-xl z-50 overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-100">
                {/* USER PROFILE HEADER (Clickable to open My Profile) */}
                <div
                  onClick={() => {
                    setIsProfileOpen(false);
                    if (onOpenProfile) onOpenProfile();
                    else setShowProfileModal(true);
                  }}
                  className="p-3.5 border-b border-slate-100 bg-slate-50/50 hover:bg-slate-100/70 transition-colors cursor-pointer flex items-center space-x-3 group"
                  title="Open My Profile"
                >
                  <div className="relative shrink-0">
                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-2xs group-hover:scale-105 transition-transform">
                      {currentUser?.initials || 'AT'}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-900 text-xs truncate group-hover:text-sky-700 transition-colors">
                      {currentUser?.name || 'Dr. Aris Thorne'}
                    </h4>
                    <p className="text-[10px] text-slate-400 truncate">
                      {currentUser?.email || 'aris.thorne@dentalcare.pro'}
                    </p>
                    <div className="mt-0.5">
                      <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-sky-50 text-sky-700 border border-sky-100 truncate max-w-full">
                        {currentUser?.role || 'Clinic Administrator'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* SIMPLIFIED NAVIGATION OPTIONS */}
                <div className="p-1.5 space-y-0.5">
                  {/* 1. My Profile */}
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      if (onOpenProfile) onOpenProfile();
                      else setShowProfileModal(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center space-x-2.5 font-medium transition-colors cursor-pointer text-left group"
                  >
                    <User className="w-4 h-4 text-slate-500 group-hover:text-sky-600 transition-colors shrink-0" />
                    <span>My Profile</span>
                  </button>

                  {/* 2. Team */}
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      if (onOpenTeam) {
                        onOpenTeam();
                      } else if (onSelectDentist && dentists.length > 0) {
                        onSelectDentist(dentists[0]);
                      } else if (onTabChange) {
                        onTabChange('dentists');
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center space-x-2.5 font-medium transition-colors cursor-pointer text-left group"
                  >
                    <Users className="w-4 h-4 text-slate-500 group-hover:text-sky-600 transition-colors shrink-0" />
                    <span>Team</span>
                  </button>

                  {/* 3. Settings */}
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      if (onOpenSettings) onOpenSettings();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center space-x-2.5 font-medium transition-colors cursor-pointer text-left group"
                  >
                    <Settings className="w-4 h-4 text-slate-500 group-hover:text-sky-600 transition-colors shrink-0" />
                    <span>Settings</span>
                  </button>

                  {/* 4. AI Assistant */}
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      if (onOpenAiModal) onOpenAiModal();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center space-x-2.5 font-medium transition-colors cursor-pointer text-left group"
                  >
                    <Sparkles className="w-4 h-4 text-sky-500 group-hover:text-sky-600 transition-colors shrink-0" />
                    <span>AI Assistant</span>
                  </button>
                </div>

                {/* 5. Sign Out (Visually separated) */}
                <div className="p-1.5 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      if (onSignOut) onSignOut();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 flex items-center space-x-2.5 font-medium transition-colors cursor-pointer text-left group"
                  >
                    <LogOut className="w-4 h-4 text-rose-500 group-hover:text-rose-600 transition-colors shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User Profile Modal */}
      {showProfileModal && (
        <UserProfileModal
          onClose={() => setShowProfileModal(false)}
          currentUser={currentUser}
          onSignOut={onSignOut}
        />
      )}
    </header>
  );
};
