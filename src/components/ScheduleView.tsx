import React, { useState, useMemo } from 'react';
import { Appointment, Patient, Dentist, AppointmentStatus } from '../types';
import { AppointmentStatusActionGroup } from './AppointmentStatusActionGroup';
import {
  Calendar,
  Clock,
  Search,
  Stethoscope,
  Eye,
  Plus,
  List,
  CalendarDays,
  X,
  UserPlus,
} from 'lucide-react';

interface ScheduleViewProps {
  appointments: Appointment[];
  patients: Patient[];
  dentists: Dentist[];
  onUpdateStatus: (appointmentId: number, newStatus: AppointmentStatus, notes?: string) => void;
  onSelectAppointment: (appointment: Appointment) => void;
  onSelectPatient: (patient: Patient) => void;
  initialDateFilter?: 'today' | 'all' | 'upcoming';
  onAddAppointment?: (appointment: Omit<Appointment, 'id'>) => void;
  onOpenAddPatient?: () => void;
}

const formatTimeTo12h = (time24: string): string => {
  if (!time24 || !time24.includes(':')) return '10:00 AM';
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  if (isNaN(h)) return '10:00 AM';
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${mStr} ${period}`;
};

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  appointments,
  patients,
  dentists,
  onUpdateStatus,
  onSelectAppointment,
  onSelectPatient,
  initialDateFilter = 'today',
  onAddAppointment,
  onOpenAddPatient,
}) => {
  const [viewMode, setViewMode] = useState<'queue' | 'week' | 'list'>('queue');
  const [dateScope, setDateScope] = useState<'today' | 'upcoming' | 'all'>(initialDateFilter);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dentistFilter, setDentistFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const todayDateStr = '2026-09-11';

  // Book Appointment modal state
  const [showBookModal, setShowBookModal] = useState(false);
  const [apptPatientId, setApptPatientId] = useState<number>(patients[0]?.id || 0);
  const [apptDentistId, setApptDentistId] = useState<number>(dentists[0]?.id || 1);
  const [apptDate, setApptDate] = useState<string>(todayDateStr);
  const [apptTime, setApptTime] = useState<string>('10:00');
  const [apptType, setApptType] = useState<string>('General Consultation');
  const [apptReason, setApptReason] = useState<string>('');
  const [apptNotes, setApptNotes] = useState<string>('');

  const openBookModal = () => {
    setApptPatientId(patients[0]?.id || 0);
    setApptDentistId(dentists[0]?.id || 1);
    setApptDate(todayDateStr);
    setApptTime('10:00');
    setApptType('General Consultation');
    setApptReason('');
    setApptNotes('');
    setShowBookModal(true);
  };

  const handleSaveBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddAppointment || !apptPatientId || !apptReason.trim()) return;
    onAddAppointment({
      patientId: apptPatientId,
      dentistId: apptDentistId || dentists[0]?.id || 1,
      date: apptDate || todayDateStr,
      time: formatTimeTo12h(apptTime),
      type: apptType.trim() || 'General Consultation',
      reason: apptReason.trim(),
      status: 'Scheduled',
      notes: apptNotes.trim(),
    });
    setShowBookModal(false);
  };

  const procedureTypes = useMemo(() => {
    const types = new Set<string>();
    appointments.forEach((a) => types.add(a.type));
    return Array.from(types).sort();
  }, [appointments]);

  const statusCounts = useMemo(() => {
    const subset = appointments.filter((a) => {
      if (dateScope === 'today') return a.date === todayDateStr;
      if (dateScope === 'upcoming') return a.date > todayDateStr;
      return true;
    });

    const counts: Record<string, number> = {
      all: subset.length,
      Confirmed: 0,
      Scheduled: 0,
      Completed: 0,
      Cancelled: 0,
      'No-show': 0,
    };
    subset.forEach((a) => {
      if (counts[a.status] !== undefined) {
        counts[a.status]++;
      }
    });
    return counts;
  }, [appointments, dateScope]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (viewMode !== 'week') {
        if (dateScope === 'today' && a.date !== todayDateStr) return false;
        if (dateScope === 'upcoming' && a.date <= todayDateStr) return false;
      }

      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (dentistFilter !== 'all' && a.dentistId !== Number(dentistFilter)) return false;
      if (typeFilter !== 'all' && a.type !== typeFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const patient = patients.find((p) => p.id === a.patientId);
        const patientName = patient ? `${patient.firstName} ${patient.lastName}`.toLowerCase() : '';
        const patientCode = patient ? patient.code.toLowerCase() : '';
        const dentist = dentists.find((d) => d.id === a.dentistId);
        const dentistName = dentist ? dentist.name.toLowerCase() : '';
        const type = a.type.toLowerCase();
        const reason = a.reason.toLowerCase();

        if (
          !patientName.includes(q) &&
          !patientCode.includes(q) &&
          !dentistName.includes(q) &&
          !type.includes(q) &&
          !reason.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [appointments, viewMode, dateScope, statusFilter, dentistFilter, typeFilter, searchQuery, patients, dentists]);

  const statusStyles: Record<AppointmentStatus, { bg: string; text: string; border: string }> = {
    Confirmed: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    Scheduled: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    Completed: { bg: 'bg-slate-100', text: 'text-slate-800', border: 'border-slate-300' },
    Cancelled: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
    'No-show': { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-300' },
  };

  const weekDays = [
    { day: 'Monday', date: '2026-09-07', short: 'Sep 7' },
    { day: 'Tuesday', date: '2026-09-08', short: 'Sep 8' },
    { day: 'Wednesday', date: '2026-09-09', short: 'Sep 9' },
    { day: 'Thursday', date: '2026-09-10', short: 'Sep 10' },
    { day: 'Friday (Today)', date: '2026-09-11', short: 'Sep 11', isToday: true },
    { day: 'Saturday', date: '2026-09-12', short: 'Sep 12' },
    { day: 'Sunday', date: '2026-09-13', short: 'Sep 13' },
  ];

  const getPatientAgeLabel = (patient?: Patient) => {
    if (!patient?.dob) return '—';
    const yr = new Date(patient.dob).getFullYear();
    return !isNaN(yr) ? `${2026 - yr}` : '—';
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* Top Header Controls Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-slate-900 flex items-center">
              <Calendar className="w-5 h-5 text-blue-600 mr-2" />
              Appointment Schedule & Clinical Queue
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              Friday, Sep 11, 2026
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time patient check-ins, chairside procedures, and attendance status management
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => setViewMode('queue')}
              className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'queue'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Daily Queue</span>
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'week'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Weekly Grid</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Full List</span>
            </button>
          </div>

          {onAddAppointment && (
            <button
              type="button"
              onClick={openBookModal}
              className="bg-sky-600 hover:bg-sky-700 text-white rounded-full px-4 py-2 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Book Appointment</span>
            </button>
          )}
        </div>
      </div>

      {/* Secondary Controls Bar: Date Scope + Filter Selectors */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {viewMode !== 'week' ? (
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setDateScope('today')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                dateScope === 'today'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Today ({appointments.filter((a) => a.date === todayDateStr).length})
            </button>
            <button
              onClick={() => setDateScope('upcoming')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                dateScope === 'upcoming'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setDateScope('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                dateScope === 'all'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Records ({appointments.length})
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>Week of September 7 - September 13, 2026</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1">
            <span className="text-xs text-slate-500 font-medium">Doctor:</span>
            <select
              value={dentistFilter}
              onChange={(e) => setDentistFilter(e.target.value)}
              className="text-xs px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Doctors</option>
              {dentists.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-1">
            <span className="text-xs text-slate-500 font-medium">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Procedures</option>
              {procedureTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search appointments..."
              className="text-xs pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 w-44"
            />
          </div>
        </div>
      </div>

      {/* Interactive Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'No-show'] as const).map((st) => {
          const isSelected = statusFilter === st;
          const count = statusCounts[st] || 0;
          return (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{st === 'all' ? 'All' : st}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 1. WEEKLY CALENDAR VIEW */}
      {viewMode === 'week' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              Weekly Chairside Grid • Click any appointment card to manage status & clinical notes
            </span>
            <span className="text-xs text-slate-500">
              Showing {filteredAppointments.length} matching appointments
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-slate-200 min-h-[500px]">
            {weekDays.map((dayObj) => {
              const dayAppts = filteredAppointments.filter((a) => a.date === dayObj.date);
              return (
                <div
                  key={dayObj.date}
                  className={`p-3 flex flex-col ${dayObj.isToday ? 'bg-blue-50/30' : 'bg-white'}`}
                >
                  <div
                    className={`pb-2 mb-2 border-b text-center ${
                      dayObj.isToday ? 'border-blue-300' : 'border-slate-100'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">{dayObj.day}</div>
                    <div
                      className={`text-[11px] font-medium inline-block px-2 py-0.5 rounded-full mt-0.5 ${
                        dayObj.isToday
                          ? 'bg-blue-600 text-white font-bold'
                          : 'text-slate-400 bg-slate-100'
                      }`}
                    >
                      {dayObj.short}
                    </div>
                  </div>

                  <div className="space-y-2 flex-1">
                    {dayAppts.length > 0 ? (
                      dayAppts.map((appt) => {
                        const patient = patients.find((p) => p.id === appt.patientId);
                        const dentist = dentists.find((d) => d.id === appt.dentistId);
                        const style = statusStyles[appt.status] || statusStyles.Scheduled;

                        return (
                          <div
                            key={appt.id}
                            onClick={() => onSelectAppointment(appt)}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer hover:shadow-md hover:border-blue-400 ${style.bg} ${style.border}`}
                          >
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="font-black text-slate-800 flex items-center">
                                <Clock className="w-3 h-3 mr-1 text-slate-400" />
                                {appt.time}
                              </span>
                              <span
                                className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold border ${style.text} ${style.border}`}
                              >
                                {appt.status}
                              </span>
                            </div>

                            <p className="text-xs font-bold text-slate-900 line-clamp-1">
                              {patient ? `${patient.firstName} ${patient.lastName}` : `Pt #${appt.patientId}`}
                            </p>
                            <p className="text-[11px] text-slate-600 font-medium line-clamp-1">{appt.type}</p>
                            <p className="text-[10px] text-slate-400 mt-1">
                              {dentist ? dentist.name : 'Dentist'}
                            </p>
                          </div>
                        );
                      })
                    ) : (
                      <div className="h-full flex items-center justify-center text-[11px] text-slate-300 italic py-6">
                        No appointments
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. DAILY QUEUE / CHAIRSIDE TIMELINE VIEW */}
      {viewMode === 'queue' && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <span className="text-xs font-bold text-slate-700">
                Chairside Patient Queue • {filteredAppointments.length} Active Bookings
              </span>
              <span className="text-xs text-slate-500">
                Click any row to open patient record or chairside status controls
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appt) => {
                  const patient = patients.find((p) => p.id === appt.patientId);
                  const dentist = dentists.find((d) => d.id === appt.dentistId);

                  return (
                    <div
                      key={appt.id}
                      onClick={() => onSelectAppointment(appt)}
                      className="p-4 hover:bg-blue-50/40 cursor-pointer transition-all flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                    >
                      <div className="flex items-center space-x-3.5">
                        <div className="text-center min-w-[70px] bg-slate-100 py-1.5 px-2 rounded-xl border border-slate-200">
                          <span className="text-xs font-black text-slate-900 block">{appt.time}</span>
                          <span className="text-[10px] text-slate-500 font-medium">{appt.date}</span>
                        </div>

                        <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm">
                          {patient ? `${patient.firstName?.[0] || ''}${patient.lastName?.[0] || ''}` : 'PT'}
                        </div>

                        <div>
                          <div className="flex items-center space-x-2">
                            <h4
                              onClick={(e) => {
                                if (patient) {
                                  e.stopPropagation();
                                  onSelectPatient(patient);
                                }
                              }}
                              className="text-sm font-bold text-slate-900 hover:text-sky-600"
                            >
                              {patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${appt.patientId}`}
                            </h4>
                            <span className="text-[11px] font-semibold text-slate-400">
                              ({patient?.code})
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {patient?.phone} • Age {getPatientAgeLabel(patient)} • {patient?.gender}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-0.5 md:text-left">
                        <div className="text-xs font-bold text-slate-900 flex items-center">
                          <Stethoscope className="w-3.5 h-3.5 text-blue-600 mr-1.5" />
                          {appt.type}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1">{appt.reason}</p>
                        <p className="text-[11px] text-slate-400 font-medium">
                          {dentist ? dentist.name : 'Attending Dentist'} ({dentist?.specialization.split('&')[0]})
                        </p>
                      </div>

                      <div
                        className="flex items-center space-x-2 self-start md:self-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <AppointmentStatusActionGroup
                          appointment={appt}
                          onUpdateStatus={onUpdateStatus}
                          size="md"
                        />

                        <button
                          onClick={() => onSelectAppointment(appt)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="View / Edit details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-10 text-center space-y-2.5">
                  <p className="text-xs font-semibold text-slate-600">
                    {appointments.length === 0
                      ? 'No appointments scheduled yet.'
                      : 'No appointments found matching your selected filters.'}
                  </p>
                  {onAddAppointment && (
                    <button
                      type="button"
                      onClick={openBookModal}
                      className="px-4 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Book Appointment</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. FULL LIST TABLE VIEW */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Time & Date</th>
                  <th className="px-5 py-3">Patient</th>
                  <th className="px-5 py-3">Procedure / Purpose</th>
                  <th className="px-5 py-3">Attending Dentist</th>
                  <th className="px-5 py-3 text-right">Status & Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((appt) => {
                    const patient = patients.find((p) => p.id === appt.patientId);
                    const dentist = dentists.find((d) => d.id === appt.dentistId);

                    return (
                      <tr
                        key={appt.id}
                        onClick={() => onSelectAppointment(appt)}
                        className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                      >
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-bold text-slate-900 text-xs">{appt.time}</span>
                          </div>
                          <span className="text-[11px] text-slate-400 block ml-5.5">{appt.date}</span>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="flex items-center space-x-2.5">
                            <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                              {patient ? `${patient.firstName?.[0] || ''}${patient.lastName?.[0] || ''}` : 'PT'}
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 block">
                                {patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${appt.patientId}`}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                {patient?.code} • {patient?.phone}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <span className="font-semibold text-slate-900 block">{appt.type}</span>
                          <span className="text-[11px] text-slate-500 line-clamp-1">{appt.reason}</span>
                        </td>

                        <td className="px-5 py-3.5">
                          <span className="font-medium text-slate-900 block">
                            {dentist ? dentist.name : 'Dentist'}
                          </span>
                          <span className="text-[11px] text-slate-400">{dentist?.specialization}</span>
                        </td>

                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div
                            className="flex items-center justify-end space-x-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <AppointmentStatusActionGroup
                              appointment={appt}
                              onUpdateStatus={onUpdateStatus}
                              size="sm"
                            />

                            <button
                              onClick={() => onSelectAppointment(appt)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                              title="View / Edit details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-400 italic">
                      No appointments found matching the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Book Appointment Modal */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setShowBookModal(false)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Book New Appointment</h3>
                <p className="text-xs text-slate-400 mt-0.5">Schedule a patient chairside slot</p>
              </div>
              <button
                type="button"
                onClick={() => setShowBookModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {patients.length === 0 ? (
              <div className="p-6 text-center space-y-3 text-xs">
                <p className="font-bold text-slate-700">Register a patient first</p>
                <p className="text-slate-400">
                  Add a patient profile before booking an appointment slot.
                </p>
                {onOpenAddPatient && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowBookModal(false);
                      onOpenAddPatient();
                    }}
                    className="px-4 py-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>+ New Patient</span>
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSaveBooking} className="p-6 space-y-4 text-xs text-slate-700">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Patient *</label>
                  <select
                    required
                    value={apptPatientId}
                    onChange={(e) => setApptPatientId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Date *</label>
                    <input
                      type="date"
                      required
                      value={apptDate}
                      onChange={(e) => setApptDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Time *</label>
                    <input
                      type="time"
                      required
                      value={apptTime}
                      onChange={(e) => setApptTime(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Attending Dentist *</label>
                    <select
                      value={apptDentistId}
                      onChange={(e) => setApptDentistId(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      {dentists.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Procedure Type *</label>
                    <input
                      type="text"
                      required
                      list="schedule-appt-types"
                      value={apptType}
                      onChange={(e) => setApptType(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <datalist id="schedule-appt-types">
                      <option value="General Consultation" />
                      <option value="General Cleaning" />
                      <option value="Root Canal Treatment" />
                      <option value="Tooth Extraction" />
                      <option value="Crown Placement" />
                      <option value="Orthodontic Review" />
                    </datalist>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reason for Visit *</label>
                  <input
                    type="text"
                    required
                    value={apptReason}
                    onChange={(e) => setApptReason(e.target.value)}
                    placeholder="e.g. Sensitivity in lower molar"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Notes</label>
                  <textarea
                    rows={2}
                    value={apptNotes}
                    onChange={(e) => setApptNotes(e.target.value)}
                    placeholder="Optional reception notes..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowBookModal(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-xs cursor-pointer"
                  >
                    Schedule Appointment
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
