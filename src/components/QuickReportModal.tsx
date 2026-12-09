import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  RotateCw,
  Clock,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Check,
  Calendar,
  Sparkles,
  ArrowLeft,
  Filter,
} from 'lucide-react';
import { Appointment, Patient, Followup, Treatment, Dentist } from '../types';

interface QuickReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  todayDateStr: string;
  appointments: Appointment[];
  patients: Patient[];
  followups: Followup[];
  treatments: Treatment[];
  dentists: Dentist[];
  onNavigateSchedule: () => void;
  onNavigateRecalls: () => void;
  onNavigateTreatments: () => void;
  onSelectPatient: (patient: Patient) => void;
  onSelectAppointment: (appointment: Appointment) => void;
}

type SummaryCategory = 'appointments' | 'attention' | 'procedures' | 'followups';

export const QuickReportModal: React.FC<QuickReportModalProps> = ({
  isOpen,
  onClose,
  todayDateStr,
  appointments,
  patients,
  followups,
  treatments,
  dentists,
  onNavigateSchedule,
  onNavigateRecalls,
  onNavigateTreatments,
  onSelectPatient,
  onSelectAppointment,
}) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [showAllAttention, setShowAllAttention] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<SummaryCategory | null>(null);

  // Reset selected category when opened
  useEffect(() => {
    if (isOpen) {
      setSelectedCategory(null);
      setShowAllAttention(false);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setRefreshKey((prev) => prev + 1);
      setIsRefreshing(false);
      setJustRefreshed(true);
      setTimeout(() => setJustRefreshed(false), 2000);
    }, 300);
  };

  // Formatted date string (e.g. "Friday, September 11, 2026")
  const formattedDate = useMemo(() => {
    try {
      const parts = todayDateStr.split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const dateObj = new Date(year, month, day);
        return dateObj.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
      }
    } catch {
      // fallback
    }
    return todayDateStr;
  }, [todayDateStr]);

  // Today's appointments
  const todayAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.date === todayDateStr)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, todayDateStr, refreshKey]);

  // Overdue followups
  const overdueFollowups = useMemo(() => {
    const todayMs = new Date(todayDateStr).getTime();
    return followups
      .filter((f) => {
        if (f.status !== 'Pending' && f.status !== 'Contacted') return false;
        const targetMs = new Date(f.followupDate).getTime();
        return targetMs < todayMs;
      })
      .map((f) => {
        const patient = patients.find((p) => p.id === f.patientId);
        const diffDays = Math.max(
          1,
          Math.round((todayMs - new Date(f.followupDate).getTime()) / (1000 * 60 * 60 * 24))
        );
        return {
          followup: f,
          patient,
          overdueDays: diffDays,
        };
      })
      .sort((a, b) => b.overdueDays - a.overdueDays);
  }, [followups, patients, todayDateStr, refreshKey]);

  // Important appointments / complex procedures scheduled today
  const importantAppointments = useMemo(() => {
    return todayAppointments
      .filter((appt) => {
        const typeLower = appt.type.toLowerCase();
        return (
          typeLower.includes('root canal') ||
          typeLower.includes('extraction') ||
          typeLower.includes('surgical') ||
          typeLower.includes('implant')
        );
      })
      .map((appt) => {
        const patient = patients.find((p) => p.id === appt.patientId);
        const dentist = dentists.find((d) => d.id === appt.dentistId);
        return {
          appointment: appt,
          patient,
          dentist,
        };
      });
  }, [todayAppointments, patients, dentists, refreshKey]);

  // Genuine high-priority items that need immediate attention:
  // 1. Allergies on patients visiting today (Urgent Red)
  // 2. Significant medical conditions on patients visiting today (Attention Orange)
  const attentionItems = useMemo(() => {
    const items: {
      id: string;
      patient: Patient;
      appointment?: Appointment;
      severity: 'urgent' | 'attention';
      title: string;
      subtitle: string;
      context: string;
    }[] = [];

    todayAppointments.forEach((appt) => {
      const patient = patients.find((p) => p.id === appt.patientId);
      if (!patient) return;

      // Allergies (Urgent Red) - Only genuine allergies, no "None"
      if (
        patient.allergies &&
        patient.allergies.toLowerCase() !== 'none' &&
        patient.allergies.trim() !== ''
      ) {
        items.push({
          id: `allergy-${patient.id}`,
          patient,
          appointment: appt,
          severity: 'urgent',
          title: `${patient.firstName} ${patient.lastName}`,
          subtitle: `${patient.allergies} allergy`,
          context: `${appt.type} • ${appt.time}`,
        });
      }

      // Significant medical alerts (Attention Orange)
      if (patient.medicalNotes && patient.medicalNotes.trim() !== '') {
        const notesLower = patient.medicalNotes.toLowerCase();
        const isSignificant =
          notesLower.includes('hypertension') ||
          notesLower.includes('diabetes') ||
          notesLower.includes('cardiac') ||
          notesLower.includes('bleeding') ||
          notesLower.includes('braces') ||
          notesLower.includes('molar');

        // Extract a clean, concise phrase
        let conciseReason = patient.medicalNotes;
        if (notesLower.includes('hypertension')) conciseReason = 'Hypertension (monitor vitals)';
        else if (notesLower.includes('diabetes')) conciseReason = 'Type-2 Diabetes';
        else if (notesLower.includes('bleeding')) conciseReason = 'Bleeding / Hemostasis alert';
        else if (notesLower.includes('cardiac')) conciseReason = 'Cardiac history';
        else if (patient.medicalNotes.length > 35) conciseReason = patient.medicalNotes.slice(0, 35) + '...';

        if (isSignificant) {
          items.push({
            id: `med-${patient.id}`,
            patient,
            appointment: appt,
            severity: 'attention',
            title: `${patient.firstName} ${patient.lastName}`,
            subtitle: conciseReason,
            context: `${appt.type} • ${appt.time}`,
          });
        }
      }
    });

    return items;
  }, [todayAppointments, patients, refreshKey]);

  // Overdue followups that need urgent attention (top 3)
  const urgentFollowups = useMemo(() => {
    return overdueFollowups.slice(0, 3);
  }, [overdueFollowups]);

  // Total summary count of items that need attention
  const needAttentionCount = attentionItems.length + (overdueFollowups.length > 0 ? 1 : 0);

  // Short, punchy priorities for today (max 3-4 points)
  const priorities = useMemo(() => {
    const list: string[] = [];

    // Priority: Allergies
    const urgentAllergy = attentionItems.find((a) => a.severity === 'urgent');
    if (urgentAllergy) {
      list.push(`Review ${urgentAllergy.patient.firstName} ${urgentAllergy.patient.lastName}'s ${urgentAllergy.subtitle} before treatment.`);
    }

    // Priority: Major Procedures
    if (importantAppointments.length > 0) {
      const firstMajor = importantAppointments[0];
      const patName = firstMajor.patient
        ? `${firstMajor.patient.firstName} ${firstMajor.patient.lastName}`
        : 'scheduled patient';
      list.push(`Prepare for ${patName}'s ${firstMajor.appointment.type} at ${firstMajor.appointment.time}.`);
    }

    // Priority: Overdue recalls
    if (overdueFollowups.length > 0) {
      list.push(`Review ${overdueFollowups.length} overdue patient recall${overdueFollowups.length > 1 ? 's' : ''}.`);
    }

    // Fallback if quiet day
    if (list.length === 0) {
      if (todayAppointments.length > 0) {
        list.push(`Conduct scheduled consultations and complete patient clinical notes.`);
      } else {
        list.push('No urgent clinical actions required for today.');
      }
    }

    return list.slice(0, 3);
  }, [attentionItems, importantAppointments, overdueFollowups, todayAppointments.length]);

  if (!isOpen) return null;

  const displayedAttentionItems = showAllAttention ? attentionItems : attentionItems.slice(0, 4);

  // Helper to handle card click (toggles off if currently selected)
  const handleCardClick = (cat: SummaryCategory) => {
    setSelectedCategory((prev) => (prev === cat ? null : cat));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-report-heading"
    >
      {/* Backdrop click to dismiss */}
      <div
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
        aria-label="Close Quick Report"
      />

      {/* Floating Center Card */}
      <div className="relative w-full max-w-3xl max-h-[88vh] bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200/90 flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-150">
        
        {/* HEADER */}
        <header className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0 bg-white">
          {/* LEFT SIDE */}
          <div className="min-w-0">
            <div className="flex items-center space-x-3 flex-wrap gap-y-1.5">
              <h2 id="quick-report-heading" className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                QUICK REPORT
              </h2>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100/90 text-slate-600 border border-slate-200/80">
                {formattedDate}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-2.5 leading-normal">
              Important information and priorities for today's clinic operations.
            </p>
          </div>

          {/* RIGHT SIDE: Refresh & Close Controls */}
          <div className="flex items-center space-x-2 shrink-0 pt-0.5">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium flex items-center space-x-1.5 transition-colors cursor-pointer"
              title="Refresh Report"
              aria-label="Refresh Report"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-sky-600' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Close (Esc)"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Refresh confirmation toast */}
        {justRefreshed && (
          <div className="px-6 py-1.5 bg-emerald-50 border-b border-emerald-100 text-emerald-800 text-xs font-medium flex items-center space-x-2 animate-in fade-in">
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Report updated with latest clinic data.</span>
          </div>
        )}

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 text-slate-700">

          {/* 1. TODAY'S OVERVIEW (Fully Clickable Interactive Summary Cards) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between pb-0.5">
              <div className="flex items-center space-x-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
                  Today's Overview
                </span>
                <span className="text-slate-300 hidden sm:inline">•</span>
                <span className="text-xs text-slate-500">
                  {selectedCategory
                    ? `Selected: ${
                        selectedCategory === 'appointments'
                          ? 'Appointments Today'
                          : selectedCategory === 'attention'
                          ? 'Needs Attention'
                          : selectedCategory === 'procedures'
                          ? 'Important Procedures'
                          : 'Overdue Follow-ups'
                      }`
                    : "Select a category to quickly review important information."}
                </span>
              </div>
              {selectedCategory && (
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-[11px] font-semibold text-sky-600 hover:text-sky-800 hover:underline flex items-center space-x-1 cursor-pointer transition-colors shrink-0"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Show All Overview</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Card 1: Appointments Today */}
              <button
                type="button"
                onClick={() => handleCardClick('appointments')}
                aria-pressed={selectedCategory === 'appointments'}
                className={`p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer group relative ${
                  selectedCategory === 'appointments'
                    ? 'border-sky-500 bg-sky-50/80 ring-2 ring-sky-500/20 shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100/70 border-slate-200/70 hover:border-slate-300 hover:shadow-xs'
                }`}
                title="Click to view all appointments today"
              >
                <div className="flex items-start justify-between">
                  <div className={`text-xl font-bold ${
                    selectedCategory === 'appointments' ? 'text-sky-700' : 'text-slate-900'
                  }`}>
                    {todayAppointments.length}
                  </div>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-all duration-150 ${
                      selectedCategory === 'appointments'
                        ? 'text-sky-600 rotate-90'
                        : 'opacity-0 group-hover:opacity-100 text-slate-400 group-hover:translate-x-0.5'
                    }`}
                  />
                </div>
                <div className={`text-[11px] font-medium mt-0.5 ${
                  selectedCategory === 'appointments' ? 'text-sky-800 font-semibold' : 'text-slate-500'
                }`}>
                  Appointments Today
                </div>
              </button>

              {/* Card 2: Need Attention */}
              <button
                type="button"
                onClick={() => handleCardClick('attention')}
                aria-pressed={selectedCategory === 'attention'}
                className={`p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer group relative ${
                  selectedCategory === 'attention'
                    ? 'border-rose-500 bg-rose-50/90 ring-2 ring-rose-500/20 shadow-xs'
                    : needAttentionCount > 0
                    ? 'bg-rose-50/50 hover:bg-rose-50/80 border-rose-200/80 hover:border-rose-300 hover:shadow-xs text-rose-900'
                    : 'bg-slate-50 hover:bg-slate-100/70 border-slate-200/70 hover:border-slate-300 hover:shadow-xs text-slate-900'
                }`}
                title="Click to view alerts needing attention"
              >
                <div className="flex items-start justify-between">
                  <div className={`text-xl font-bold ${
                    needAttentionCount > 0 ? 'text-rose-600' : 'text-slate-900'
                  }`}>
                    {needAttentionCount}
                  </div>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-all duration-150 ${
                      selectedCategory === 'attention'
                        ? 'text-rose-600 rotate-90'
                        : 'opacity-0 group-hover:opacity-100 text-slate-400 group-hover:translate-x-0.5'
                    }`}
                  />
                </div>
                <div className={`text-[11px] font-medium mt-0.5 ${
                  selectedCategory === 'attention'
                    ? 'text-rose-800 font-semibold'
                    : needAttentionCount > 0
                    ? 'text-rose-700'
                    : 'text-slate-500'
                }`}>
                  Need Attention
                </div>
              </button>

              {/* Card 3: Important Procedures */}
              <button
                type="button"
                onClick={() => handleCardClick('procedures')}
                aria-pressed={selectedCategory === 'procedures'}
                className={`p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer group relative ${
                  selectedCategory === 'procedures'
                    ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/20 shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100/70 border-slate-200/70 hover:border-slate-300 hover:shadow-xs'
                }`}
                title="Click to view today's important procedures"
              >
                <div className="flex items-start justify-between">
                  <div className={`text-xl font-bold ${
                    selectedCategory === 'procedures' ? 'text-amber-700' : 'text-slate-900'
                  }`}>
                    {importantAppointments.length}
                  </div>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-all duration-150 ${
                      selectedCategory === 'procedures'
                        ? 'text-amber-600 rotate-90'
                        : 'opacity-0 group-hover:opacity-100 text-slate-400 group-hover:translate-x-0.5'
                    }`}
                  />
                </div>
                <div className={`text-[11px] font-medium mt-0.5 ${
                  selectedCategory === 'procedures' ? 'text-amber-800 font-semibold' : 'text-slate-500'
                }`}>
                  Important Procedure{importantAppointments.length === 1 ? '' : 's'}
                </div>
              </button>

              {/* Card 4: Overdue Follow-ups */}
              <button
                type="button"
                onClick={() => handleCardClick('followups')}
                aria-pressed={selectedCategory === 'followups'}
                className={`p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer group relative ${
                  selectedCategory === 'followups'
                    ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20 shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100/70 border-slate-200/70 hover:border-slate-300 hover:shadow-xs'
                }`}
                title="Click to view overdue follow-ups"
              >
                <div className="flex items-start justify-between">
                  <div className={`text-xl font-bold ${
                    selectedCategory === 'followups' ? 'text-blue-700' : 'text-slate-900'
                  }`}>
                    {overdueFollowups.length}
                  </div>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-all duration-150 ${
                      selectedCategory === 'followups'
                        ? 'text-blue-600 rotate-90'
                        : 'opacity-0 group-hover:opacity-100 text-slate-400 group-hover:translate-x-0.5'
                    }`}
                  />
                </div>
                <div className={`text-[11px] font-medium mt-0.5 ${
                  selectedCategory === 'followups' ? 'text-blue-800 font-semibold' : 'text-slate-500'
                }`}>
                  Overdue Follow-ups
                </div>
              </button>
            </div>

            {/* Subtle transition divider */}
            <div className="border-b border-slate-100/90 pt-1" />
          </section>

          {/* ========================================================
              FOCUSED CONTENT VIEWS (When a card is selected)
             ======================================================== */}

          {/* FOCUSED VIEW 1: APPOINTMENTS TODAY */}
          {selectedCategory === 'appointments' && (
            <div className="space-y-2.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Today's Appointments ({todayAppointments.length})
                  </h3>
                </div>
                <button
                  onClick={() => {
                    onClose();
                    onNavigateSchedule();
                  }}
                  className="text-xs font-semibold text-sky-600 hover:text-sky-800 hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <span>View Schedule</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>

              {todayAppointments.length === 0 ? (
                <div className="py-4 px-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>No appointments scheduled for today.</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {todayAppointments.map((appt) => {
                    const patient = patients.find((p) => p.id === appt.patientId);
                    const dentist = dentists.find((d) => d.id === appt.dentistId);
                    const isConfirmed = appt.status === 'Confirmed';
                    const isCompleted = appt.status === 'Completed';

                    return (
                      <div
                        key={appt.id}
                        className="py-2.5 px-3 rounded-xl border border-slate-200/70 bg-white hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          {/* Time tag */}
                          <div className="shrink-0 px-2 py-1 bg-slate-100/90 text-slate-800 rounded-lg text-[11px] font-bold tracking-tight">
                            {appt.time}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center space-x-2 flex-wrap">
                              <span className="text-xs font-semibold text-slate-900">
                                {patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${appt.patientId}`}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="text-xs font-medium text-slate-700">
                                {appt.type}
                              </span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                  isConfirmed
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : isCompleted
                                    ? 'bg-slate-100 text-slate-700'
                                    : 'bg-sky-100 text-sky-800'
                                }`}
                              >
                                {appt.status}
                              </span>
                            </div>
                            {dentist && (
                              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                                Attending: {dentist.name}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center space-x-1 shrink-0">
                          {patient && (
                            <button
                              onClick={() => {
                                onClose();
                                onSelectPatient(patient);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-sky-600 hover:text-sky-800 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer flex items-center space-x-0.5"
                            >
                              <span>View Patient</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* FOCUSED VIEW 2: NEED ATTENTION */}
          {selectedCategory === 'attention' && (
            <div className="space-y-2.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Needs Attention ({attentionItems.length})
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400">
                  Urgent patient alerts & chairside cautions
                </span>
              </div>

              {attentionItems.length === 0 ? (
                <div className="py-4 px-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>No urgent clinical alerts or drug allergies for today's scheduled patients.</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {attentionItems.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 px-3 rounded-xl border border-rose-200/70 bg-rose-50/20 hover:bg-rose-50/40 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <span
                          className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                            item.severity === 'urgent' ? 'bg-rose-500' : 'bg-amber-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center space-x-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900">
                              {item.title}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span
                              className={`text-xs font-bold ${
                                item.severity === 'urgent' ? 'text-rose-700' : 'text-amber-800'
                              }`}
                            >
                              {item.subtitle}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.context}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          onClose();
                          onSelectPatient(item.patient);
                        }}
                        className="shrink-0 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:text-rose-900 hover:bg-rose-100/60 rounded-lg transition-colors cursor-pointer flex items-center space-x-0.5"
                      >
                        <span>View</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FOCUSED VIEW 3: IMPORTANT PROCEDURES */}
          {selectedCategory === 'procedures' && (
            <div className="space-y-2.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Important Procedures Today ({importantAppointments.length})
                  </h3>
                </div>
                <button
                  onClick={() => {
                    onClose();
                    onNavigateTreatments();
                  }}
                  className="text-xs font-semibold text-sky-600 hover:text-sky-800 hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <span>All Treatments</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>

              {importantAppointments.length === 0 ? (
                <div className="py-4 px-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>No major surgical or endodontic procedures scheduled for today.</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {importantAppointments.map(({ appointment, patient, dentist }) => (
                    <div
                      key={appointment.id}
                      className="py-2.5 px-3 rounded-xl border border-amber-200/70 bg-amber-50/20 hover:bg-amber-50/40 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <span className="text-base shrink-0">🦷</span>
                        <div className="min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold text-slate-900">
                              {patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${appointment.patientId}`}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-xs font-semibold text-amber-900">
                              {appointment.type}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center space-x-1.5">
                            <span className="font-medium text-slate-700">{appointment.time}</span>
                            {dentist && (
                              <>
                                <span>•</span>
                                <span>Attending: {dentist.name}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        {patient && (
                          <button
                            onClick={() => {
                              onClose();
                              onSelectPatient(patient);
                            }}
                            className="px-2.5 py-1 text-xs font-semibold text-amber-800 hover:text-amber-950 hover:bg-amber-100/60 rounded-lg transition-colors cursor-pointer flex items-center space-x-0.5"
                          >
                            <span>View Patient</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FOCUSED VIEW 4: OVERDUE FOLLOW-UPS */}
          {selectedCategory === 'followups' && (
            <div className="space-y-2.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Overdue Follow-ups ({overdueFollowups.length})
                  </h3>
                </div>
                <button
                  onClick={() => {
                    onClose();
                    onNavigateRecalls();
                  }}
                  className="text-xs font-semibold text-sky-600 hover:text-sky-800 hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <span>View All Recall Alerts</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>

              {overdueFollowups.length === 0 ? (
                <div className="py-4 px-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>No overdue patient follow-ups or pending recall alerts.</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {overdueFollowups.map(({ followup, patient, overdueDays }) => (
                    <div
                      key={followup.id}
                      className="py-2.5 px-3 rounded-xl border border-slate-200/70 bg-white hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold text-slate-900">
                              {patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${followup.patientId}`}
                            </span>
                            <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-100">
                              Overdue by {overdueDays} day{overdueDays === 1 ? '' : 's'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 truncate mt-0.5">
                            {followup.reason}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        {patient && (
                          <button
                            onClick={() => {
                              onClose();
                              onSelectPatient(patient);
                            }}
                            className="px-2 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          >
                            Patient
                          </button>
                        )}
                        <button
                          onClick={() => {
                            onClose();
                            onNavigateRecalls();
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-sky-600 hover:text-sky-800 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer flex items-center space-x-0.5"
                        >
                          <span>View Recall</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              DEFAULT VIEW (When NO card is selected: selectedCard === null)
             ======================================================== */}
          {selectedCategory === null && (
            <>
              {/* 2. TODAY'S PRIORITIES (Actionable concise points) */}
              <section className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Today's Priorities
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {priorities.map((item, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-slate-400 font-bold">•</span>
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 3. 🔴 NEEDS ATTENTION (Clean compact list rows) */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center space-x-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                    <span>Needs Attention</span>
                    {attentionItems.length > 0 && (
                      <span className="ml-1 text-[11px] font-semibold text-slate-400">
                        ({attentionItems.length})
                      </span>
                    )}
                  </h3>
                  {attentionItems.length > 4 && (
                    <button
                      onClick={() => setShowAllAttention(!showAllAttention)}
                      className="text-xs font-medium text-sky-600 hover:text-sky-800 cursor-pointer"
                    >
                      {showAllAttention ? 'Show Less' : `View All Alerts (${attentionItems.length}) →`}
                    </button>
                  )}
                </div>

                {attentionItems.length === 0 ? (
                  <div className="py-3 px-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>No urgent clinical alerts or drug allergies for today.</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {displayedAttentionItems.map((item) => (
                      <div
                        key={item.id}
                        className="py-2 px-3 rounded-xl border border-slate-200/70 bg-white hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <span
                            className={`h-2 w-2 rounded-full shrink-0 ${
                              item.severity === 'urgent' ? 'bg-rose-500' : 'bg-amber-500'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center space-x-2 flex-wrap">
                              <span className="text-xs font-semibold text-slate-900">
                                {item.title}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span
                                className={`text-xs font-medium ${
                                  item.severity === 'urgent' ? 'text-rose-700' : 'text-amber-800'
                                }`}
                              >
                                {item.subtitle}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {item.context}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            onClose();
                            onSelectPatient(item.patient);
                          }}
                          className="shrink-0 px-2.5 py-1 text-xs font-semibold text-sky-600 hover:text-sky-800 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer flex items-center space-x-0.5"
                        >
                          <span>View</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 4. 🟠 IMPORTANT TODAY (Complex procedures requiring preparation) */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center space-x-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span>Important Today</span>
                    {importantAppointments.length > 0 && (
                      <span className="ml-1 text-[11px] font-semibold text-slate-400">
                        ({importantAppointments.length})
                      </span>
                    )}
                  </h3>
                </div>

                {importantAppointments.length === 0 ? (
                  <div className="py-3 px-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>No complex surgical or endodontic procedures scheduled for today.</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {importantAppointments.map(({ appointment, patient }) => (
                      <div
                        key={appointment.id}
                        className="py-2 px-3 rounded-xl border border-slate-200/70 bg-white hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <span className="text-sm shrink-0">🦷</span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900">
                              {patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${appointment.patientId}`}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {appointment.type} • {appointment.time}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1 shrink-0">
                          {patient && (
                            <button
                              onClick={() => {
                                onClose();
                                onSelectPatient(patient);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-sky-600 hover:text-sky-800 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer flex items-center space-x-0.5"
                            >
                              <span>View Patient</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 5. 🔵 FOLLOW-UPS (Overdue follow-ups) */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center space-x-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    <span>Follow-ups Requiring Attention</span>
                    {overdueFollowups.length > 0 && (
                      <span className="ml-1 text-[11px] font-semibold text-slate-400">
                        ({overdueFollowups.length})
                      </span>
                    )}
                  </h3>
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateRecalls();
                    }}
                    className="text-xs font-medium text-sky-600 hover:text-sky-800 flex items-center cursor-pointer"
                  >
                    View Recall Alerts <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                  </button>
                </div>

                {overdueFollowups.length === 0 ? (
                  <div className="py-3 px-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>No overdue follow-ups or recall reviews.</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {urgentFollowups.map(({ followup, patient, overdueDays }) => (
                      <div
                        key={followup.id}
                        className="py-2 px-3 rounded-xl border border-slate-200/70 bg-white hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-semibold text-slate-900">
                                {patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${followup.patientId}`}
                              </span>
                              <span className="text-[11px] font-medium text-rose-600">
                                Overdue by {overdueDays} day{overdueDays === 1 ? '' : 's'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {followup.reason}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            onClose();
                            onNavigateRecalls();
                          }}
                          className="shrink-0 px-2.5 py-1 text-xs font-semibold text-sky-600 hover:text-sky-800 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer flex items-center space-x-0.5"
                        >
                          <span>View Recall</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

        </div>

        {/* FOOTER */}
        <footer className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-400">
            Press <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono text-slate-600">Esc</kbd> to close
          </div>

          <div className="flex items-center space-x-2">
            {selectedCategory ? (
              <button
                onClick={() => setSelectedCategory(null)}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium text-xs transition-colors cursor-pointer flex items-center space-x-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Show All Overview</span>
              </button>
            ) : null}
            <button
              onClick={() => {
                onClose();
                onNavigateSchedule();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-medium text-xs transition-colors cursor-pointer flex items-center space-x-1"
            >
              <span>Open Today's Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </footer>

      </div>
    </div>
  );
};
