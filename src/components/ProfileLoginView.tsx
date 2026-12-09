import React, { useMemo, useState } from 'react';
import {
  Stethoscope,
  ShieldCheck,
  ArrowRight,
  UserPlus,
  Clock,
  Mail,
  X,
  UserCheck,
  Search,
  Users,
  CalendarCheck,
  Activity,
  Trash2,
} from 'lucide-react';
import { ActiveUser, Dentist } from '../types';

interface ProfileLoginViewProps {
  dentists: Dentist[];
  adminProfile: ActiveUser;
  onSelectProfile: (user: ActiveUser) => void;
  onAddDoctor: (doctor: Omit<Dentist, 'id'>) => Dentist;
  onDeleteDentist?: (dentistId: number) => void;
  totalPatientsCount?: number;
  todayAppointmentsCount?: number;
}

type SpecialtyFilter = 'all' | 'general' | 'endodontics' | 'orthodontics';

const SPECIALTY_TABS: { id: SpecialtyFilter; label: string }[] = [
  { id: 'all', label: 'All Specialists' },
  { id: 'general', label: 'General & Cosmetic' },
  { id: 'endodontics', label: 'Endodontics' },
  { id: 'orthodontics', label: 'Orthodontics' },
];

const AVATAR_TONES = [
  'bg-sky-100 text-sky-700 ring-sky-200/80',
  'bg-indigo-100 text-indigo-700 ring-indigo-200/80',
  'bg-emerald-100 text-emerald-700 ring-emerald-200/80',
  'bg-amber-100 text-amber-700 ring-amber-200/80',
  'bg-violet-100 text-violet-700 ring-violet-200/80',
  'bg-cyan-100 text-cyan-700 ring-cyan-200/80',
];

export function computeUserInitials(fullName: string): string {
  const cleaned = fullName.replace(/^Dr\.?\s+/i, '').trim();
  if (!cleaned) return 'DC';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const ProfileLoginView: React.FC<ProfileLoginViewProps> = ({
  dentists,
  adminProfile,
  onSelectProfile,
  onAddDoctor,
  onDeleteDentist,
  totalPatientsCount = 0,
  todayAppointmentsCount = 0,
}) => {
  const [specialtyFilter, setSpecialtyFilter] = useState<SpecialtyFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Add Doctor Modal state
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('General Dentistry');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [workingHoursStart, setWorkingHoursStart] = useState('09:00 AM');
  const [workingHoursEnd, setWorkingHoursEnd] = useState('05:00 PM');
  const [formError, setFormError] = useState('');

  const activeDoctorsCount = useMemo(
    () => dentists.filter((d) => d.status === 'active').length,
    [dentists]
  );

  const filteredDentists = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return dentists.filter((doc) => {
      const spec = doc.specialization.toLowerCase();
      if (specialtyFilter === 'general' && !spec.includes('general') && !spec.includes('cosmetic')) {
        return false;
      }
      if (specialtyFilter === 'endodontics' && !spec.includes('endo')) {
        return false;
      }
      if (specialtyFilter === 'orthodontics' && !spec.includes('ortho')) {
        return false;
      }

      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        spec.includes(q) ||
        doc.email.toLowerCase().includes(q)
      );
    });
  }, [dentists, specialtyFilter, searchTerm]);

  const handleSelectDentist = (doc: Dentist) => {
    const user: ActiveUser = {
      id: `dentist-${doc.id}`,
      name: doc.name,
      email: doc.email || `${doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@dentalcare.pro`,
      phone: doc.phone,
      role: doc.specialization || 'Attending Dentist',
      initials: computeUserInitials(doc.name),
      isAdmin: false,
      dentistId: doc.id,
      specialization: doc.specialization,
    };
    onSelectProfile(user);
  };

  const handleCreateAndSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedSpec = specialization.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedSpec || !trimmedPhone) {
      setFormError('Please enter doctor name, specialization, and phone number.');
      return;
    }

    const formattedName = /^dr\.?\s/i.test(trimmedName) ? trimmedName : `Dr. ${trimmedName}`;
    const resolvedEmail =
      email.trim() ||
      `${formattedName
        .replace(/^Dr\.?\s+/i, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '.')}@dentalcare.pro`;

    const createdDoctor = onAddDoctor({
      name: formattedName,
      specialization: trimmedSpec,
      phone: trimmedPhone,
      email: resolvedEmail,
      workingHoursStart: workingHoursStart.trim() || '09:00 AM',
      workingHoursEnd: workingHoursEnd.trim() || '05:00 PM',
      status: 'active',
    });

    setShowAddDoctorModal(false);
    setName('');
    setSpecialization('General Dentistry');
    setPhone('');
    setEmail('');
    setFormError('');

    handleSelectDentist(createdDoctor);
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 antialiased selection:bg-sky-100">
      {/* ================================================================ */}
      {/* LEFT BRAND & TELEMETRY PANEL (lg:col-span-5)                     */}
      {/* ================================================================ */}
      <aside className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 text-white p-8 lg:p-12 flex flex-col justify-between gap-10 relative overflow-hidden">
        {/* Subtle ambient radial glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

        {/* Top: Emblem, System Online Indicator & Headline */}
        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="h-11 w-11 rounded-2xl bg-sky-500/20 border border-sky-400/30 text-sky-300 flex items-center justify-center shadow-xs">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold tracking-tight text-white">DentalCare Pro</p>
                <p className="text-[11px] font-medium text-sky-300/80">Operatory Terminal</p>
              </div>
            </div>

            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-[11px] font-bold tracking-wider uppercase">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>SYSTEM ONLINE</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h1 className="text-3xl lg:text-[2.15rem] font-bold tracking-tight text-white leading-[1.15]">
              Clinical Intelligence &amp; Operatory Workspace.
            </h1>
            <p className="text-sm text-slate-300/90 leading-relaxed max-w-md">
              Authenticated terminal for dental specialists and clinic administration. Select your
              clinician badge or enter the practice console to manage patient care.
            </p>
          </div>
        </div>

        {/* Middle: Frosted-Glass Live Clinic Snapshot Widget */}
        <div className="relative z-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-5 lg:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Live Clinic Snapshot
              </span>
            </div>
            <span className="text-[11px] font-medium text-sky-300/80 tabular-nums">
              Real-time state
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-950/40 border border-white/10 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <Users className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <p className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {totalPatientsCount}
              </p>
              <p className="text-[11px] font-medium text-slate-300 leading-tight">
                Registered Patients
              </p>
            </div>

            <div className="rounded-2xl bg-slate-950/40 border border-white/10 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <CalendarCheck className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <p className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {todayAppointmentsCount}
              </p>
              <p className="text-[11px] font-medium text-slate-300 leading-tight">
                Appointments Today
              </p>
            </div>

            <div className="rounded-2xl bg-slate-950/40 border border-white/10 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {activeDoctorsCount}
              </p>
              <p className="text-[11px] font-medium text-slate-300 leading-tight">
                Doctors on Duty
              </p>
            </div>
          </div>
        </div>

        {/* Bottom: Dedicated Clinic Administrator Access Card */}
        <div className="relative z-10 rounded-3xl bg-white/[0.07] border border-white/15 p-5 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center space-x-3.5 min-w-0">
              <div className="relative shrink-0">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white font-bold text-sm flex items-center justify-center shadow-md">
                  {adminProfile.initials}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                    Clinic Administrator
                  </span>
                </div>
                <p className="text-sm font-bold text-white truncate mt-0.5">{adminProfile.name}</p>
                <p className="text-[11px] text-slate-300/80 truncate">
                  {adminProfile.name} • Full Practice Control
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectProfile(adminProfile)}
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-sky-50 text-slate-900 text-xs font-bold shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0 group"
            >
              <span>Admin Console</span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-600 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </aside>

      {/* ================================================================ */}
      {/* RIGHT CLINICIAN SMART-BADGE SELECTOR (lg:col-span-7)             */}
      {/* ================================================================ */}
      <main className="lg:col-span-7 bg-[#F8FAFC] p-8 lg:p-12 flex flex-col justify-between gap-8">
        <div className="max-w-3xl w-full mx-auto space-y-6">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                Clinician Authentication
              </p>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
                Select Clinician Profile
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setFormError('');
                setShowAddDoctorModal(true);
              }}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Add New Doctor</span>
            </button>
          </div>

          {/* Specialty Filter Tabs & Compact Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
            <div className="flex flex-wrap items-center gap-1.5">
              {SPECIALTY_TABS.map((tab) => {
                const isSelected = specialtyFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSpecialtyFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-white text-slate-600 border border-slate-200/80 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-56 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search doctor or email..."
                className="w-full pl-8 pr-7 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:border-sky-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Digital Clinician ID Badges */}
          {dentists.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">No clinician badges registered yet</p>
                <p className="text-xs text-slate-500">
                  Add a new doctor profile to generate an instant clinician workspace badge.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddDoctorModal(true)}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Add New Doctor</span>
              </button>
            </div>
          ) : filteredDentists.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-bold text-slate-900">No matching clinician profiles</p>
              <p className="text-xs text-slate-500">
                Try switching specialty filters or clearing your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSpecialtyFilter('all');
                  setSearchTerm('');
                }}
                className="inline-flex items-center px-4 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredDentists.map((doc, idx) => {
                const initials = computeUserInitials(doc.name);
                const isActive = doc.status === 'active';
                const avatarTone = AVATAR_TONES[(doc.id + idx) % AVATAR_TONES.length];
                const isConfirmingDelete = confirmDeleteId === doc.id;

                return (
                  <div
                    key={doc.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (!isConfirmingDelete) handleSelectDentist(doc);
                    }}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
                        e.preventDefault();
                        if (!isConfirmingDelete) handleSelectDentist(doc);
                      }
                    }}
                    className="w-full text-left rounded-2xl bg-white border border-slate-200/80 hover:border-sky-400 hover:shadow-lg transition-all p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group cursor-pointer"
                  >
                    {/* Left Side: Monogram Avatar + Clinician Credentials */}
                    <div className="flex items-center space-x-4 min-w-0">
                      <div className="relative shrink-0">
                        <div
                          className={`h-14 w-14 rounded-2xl font-bold text-base flex items-center justify-center ring-1 transition-transform group-hover:scale-105 ${avatarTone}`}
                        >
                          {initials}
                        </div>
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full ring-2 ring-white ${
                            isActive ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                          title={isActive ? 'On Duty' : 'Off Duty'}
                        />
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-700 transition-colors truncate">
                            {doc.name}
                          </h3>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70 text-[11px] font-semibold">
                            {doc.specialization}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center space-x-1.5 tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>
                              {doc.workingHoursStart} – {doc.workingHoursEnd}
                            </span>
                          </span>
                          <span className="inline-flex items-center space-x-1.5 min-w-0">
                            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{doc.email}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Launch Workspace Pill + Subtle Delete Safeguard */}
                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                      {isConfirmingDelete && onDeleteDentist ? (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 animate-in fade-in duration-150"
                        >
                          <span className="text-[11px] font-bold text-rose-700 px-1 whitespace-nowrap">
                            Confirm Delete?
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteDentist(doc.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 rounded-full bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectDentist(doc);
                            }}
                            className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-full bg-slate-100 border border-slate-200/80 text-slate-700 group-hover:bg-sky-600 group-hover:border-sky-600 group-hover:text-white text-xs font-bold transition-all whitespace-nowrap cursor-pointer"
                          >
                            <span>Launch Workspace</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </button>

                          {onDeleteDentist && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(doc.id);
                              }}
                              className="p-2 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer shrink-0"
                              aria-label={`Delete ${doc.name}`}
                              title={`Delete ${doc.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <footer className="max-w-3xl w-full mx-auto pt-4 border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>Click any clinician badge to launch their personalized clinical workspace.</span>
          <span className="tabular-nums font-medium text-slate-500">
            Showing {filteredDentists.length} of {dentists.length} specialists
          </span>
        </footer>
      </main>

      {/* ================================================================ */}
      {/* + ADD NEW DOCTOR MODAL                                           */}
      {/* ================================================================ */}
      {showAddDoctorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3.5">
              <div>
                <h3 className="text-base font-bold text-slate-900">New Doctor Profile</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Create a specialist profile and sign into the dashboard immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddDoctorModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateAndSignIn} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Doctor Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Elena Vance"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Specialization *
                </label>
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Prosthodontics & Implantology"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Phone *
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@dentalcare.pro"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Shift Start
                  </label>
                  <input
                    type="text"
                    value={workingHoursStart}
                    onChange={(e) => setWorkingHoursStart(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Shift End
                  </label>
                  <input
                    type="text"
                    value={workingHoursEnd}
                    onChange={(e) => setWorkingHoursEnd(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDoctorModal(false)}
                  className="px-3.5 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  Create &amp; Sign In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
