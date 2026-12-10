import React, { useState, useMemo } from 'react';
import {
  Patient,
  Appointment,
  Visit,
  Treatment,
  TreatmentCategory,
  Prescription,
  Followup,
  Dentist,
  AppointmentStatus,
  Payment,
} from '../types';
import { AppointmentStatusActionGroup } from './AppointmentStatusActionGroup';
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  MoreVertical,
  Calendar,
  Clock,
  Heart,
  AlertTriangle,
  FileText,
  Activity,
  CheckCircle2,
  Sparkles,
  Shield,
  Stethoscope,
  Pill,
  Download,
  Eye,
  Info,
  Layers,
  Search,
  Plus,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  AreaChart,
} from 'recharts';

interface PatientDetailsViewProps {
  patient: Patient;
  dentists: Dentist[];
  appointments: Appointment[];
  visits: Visit[];
  treatments: Treatment[];
  prescriptions: Prescription[];
  followups: Followup[];
  payments?: Payment[];
  todayDateStr?: string;
  onBack: () => void;
  onUpdateAppointmentStatus: (appointmentId: number, status: AppointmentStatus, notes?: string) => void;
  onSelectAppointment?: (appointment: Appointment) => void;
  onSelectFollowup?: (followup: Followup) => void;
  onAddAppointment?: (appointment: Omit<Appointment, 'id'>) => void;
  onAddVisit?: (visit: Omit<Visit, 'id'>) => void;
  onAddTreatment?: (
    treatment: Omit<Treatment, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => void;
  onAddPrescription?: (
    prescription: Omit<Prescription, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => void;
  onAddFollowup?: (
    followup: Omit<Followup, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => void;
  onCompleteTreatmentPayment?: (
    treatmentId: number,
    paymentMethod: 'UPI' | 'Card' | 'Cash' | 'Bank Transfer'
  ) => void;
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

export const PatientDetailsView: React.FC<PatientDetailsViewProps> = ({
  patient,
  dentists,
  appointments,
  visits,
  treatments,
  prescriptions,
  followups,
  payments = [],
  todayDateStr = '2026-09-11',
  onBack,
  onUpdateAppointmentStatus,
  onSelectAppointment,
  onSelectFollowup,
  onAddAppointment,
  onAddVisit,
  onAddTreatment,
  onAddPrescription,
  onAddFollowup,
  onCompleteTreatmentPayment,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'records' | 'treatments' | 'prescriptions' | 'imaging'>('overview');
  const [selectedTimelineMetric, setSelectedTimelineMetric] = useState<'hygiene' | 'periodontal' | 'treatments' | 'visits'>('hygiene');
  const [activeEntryModal, setActiveEntryModal] = useState<'appointment' | 'visit' | 'treatment' | 'prescription' | 'followup' | null>(null);
  const [settlingTreatmentId, setSettlingTreatmentId] = useState<number | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'UPI' | 'Card' | 'Cash' | 'Bank Transfer'>('UPI');

  // Appointment Form State
  const [apptDate, setApptDate] = useState(todayDateStr);
  const [apptTime, setApptTime] = useState('10:00');
  const [apptDentistId, setApptDentistId] = useState<number>(dentists[0]?.id || 1);
  const [apptType, setApptType] = useState('General Consultation');
  const [apptReason, setApptReason] = useState('');
  const [apptNotes, setApptNotes] = useState('');

  // Visit Form State
  const [visitDate, setVisitDate] = useState(todayDateStr);
  const [visitDentistId, setVisitDentistId] = useState<number>(dentists[0]?.id || 1);
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [diagnosisNotes, setDiagnosisNotes] = useState('');
  const [treatmentSummary, setTreatmentSummary] = useState('');

  // Treatment Form State
  const [procedureName, setProcedureName] = useState('');
  const [toothNumber, setToothNumber] = useState('');
  const [treatmentCategory, setTreatmentCategory] = useState<TreatmentCategory>('Filling');
  const [treatmentCost, setTreatmentCost] = useState('');
  const [treatmentStatus, setTreatmentStatus] = useState<'In Progress' | 'Completed' | 'Pending'>('Completed');
  const [treatmentVisitId, setTreatmentVisitId] = useState<number>(0);
  const [treatmentNotes, setTreatmentNotes] = useState('');

  // Prescription Form State
  const [medicationName, setMedicationName] = useState('');
  const [rxDosage, setRxDosage] = useState('');
  const [rxFrequency, setRxFrequency] = useState('');
  const [rxDuration, setRxDuration] = useState('');
  const [rxVisitId, setRxVisitId] = useState<number>(0);
  const [rxInstructions, setRxInstructions] = useState('');

  // Follow-up Form State
  const [recallDate, setRecallDate] = useState('2026-09-18');
  const [recallReason, setRecallReason] = useState('');
  const [recallVisitId, setRecallVisitId] = useState<number>(0);
  const [recallNotes, setRecallNotes] = useState('');

  // Filter clinical data for this specific patient
  const patientAppointments = useMemo(() => {
    return appointments.filter((a) => a.patientId === patient.id);
  }, [appointments, patient.id]);

  const patientVisits = useMemo(() => {
    return visits.filter((v) => v.patientId === patient.id);
  }, [visits, patient.id]);

  const patientVisitIds = useMemo(() => {
    return new Set(patientVisits.map((v) => v.id));
  }, [patientVisits]);

  const patientTreatments = useMemo(() => {
    return treatments.filter((t) => patientVisitIds.has(t.visitId));
  }, [treatments, patientVisitIds]);

  const patientPrescriptions = useMemo(() => {
    return prescriptions.filter((p) => patientVisitIds.has(p.visitId));
  }, [prescriptions, patientVisitIds]);

  const patientFollowups = useMemo(() => {
    return followups.filter((f) => f.patientId === patient.id);
  }, [followups, patient.id]);

  // Primary dentist lookup (returns null when patient has no visits or appointments yet)
  const primaryDentist = useMemo(() => {
    if (patientVisits.length > 0) {
      return dentists.find((d) => d.id === patientVisits[0].dentistId) || null;
    }
    if (patientAppointments.length > 0) {
      return dentists.find((d) => d.id === patientAppointments[0].dentistId) || null;
    }
    return null;
  }, [patientVisits, patientAppointments, dentists]);

  // Upcoming appointment
  const upcomingAppointment = useMemo(() => {
    return patientAppointments.find((a) => a.date >= todayDateStr && a.status !== 'Cancelled') || patientAppointments[0];
  }, [patientAppointments, todayDateStr]);

  // Pending recall
  const pendingRecall = useMemo(() => {
    return patientFollowups.find((f) => f.status === 'Pending' || f.status === 'Contacted');
  }, [patientFollowups]);

  // Age calculation
  const age = useMemo(() => {
    if (!patient.dob) return null;
    const birthYear = new Date(patient.dob).getFullYear();
    if (isNaN(birthYear)) return null;
    return 2026 - birthYear;
  }, [patient.dob]);

  // Dynamic hygiene score derived from recorded visits and completed treatments
  const hygieneScore = useMemo(() => {
    if (patientVisits.length === 0 && patientTreatments.length === 0) return null;
    const completedTreatments = patientTreatments.filter((t) => t.status === 'Completed').length;
    return Math.min(96, 86 + patientVisits.length * 2 + completedTreatments);
  }, [patientVisits.length, patientTreatments]);

  const hasClinicalHistory = patientVisits.length > 0 || patientTreatments.length > 0;

  // Dynamic status badge calculation
  const patientStatusBadge = useMemo(() => {
    if (patientTreatments.some((t) => t.status === 'In Progress')) {
      return {
        label: 'Active Treatment',
        classes: 'bg-amber-100 text-amber-800 border border-amber-200',
      };
    }
    if (patientTreatments.length > 0 || patientVisits.length > 0) {
      return {
        label: 'Post-Procedure Care',
        classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      };
    }
    if (patientAppointments.length > 0) {
      return {
        label: 'Scheduled Intake',
        classes: 'bg-sky-50 text-sky-700 border border-sky-200',
      };
    }
    return {
      label: 'New Patient',
      classes: 'bg-sky-50 text-sky-700 border border-sky-200',
    };
  }, [patientTreatments, patientVisits.length, patientAppointments.length]);

  // Dynamic timeline progression derived strictly from patient's actual visits & treatments
  const timelineData = useMemo(() => {
    if (patientVisits.length === 0 && patientTreatments.length === 0) {
      return [];
    }

    const sortedVisits = [...patientVisits].sort((a, b) => a.visitDate.localeCompare(b.visitDate));
    return sortedVisits.map((v, idx) => {
      const visitCost = patientTreatments
        .filter((t) => t.visitId === v.id)
        .reduce((sum, t) => sum + t.cost, 0);
      return {
        year: v.visitDate.slice(0, 10),
        hygiene: Math.min(96, 84 + (idx + 1) * 3),
        periodontal: Number(Math.max(1.0, 2.4 - idx * 0.25).toFixed(1)),
        treatments: visitCost,
        visits: idx + 1,
      };
    });
  }, [patientVisits, patientTreatments]);

  // Open entry modal helpers
  const openAppointmentModal = () => {
    setApptDate(todayDateStr);
    setApptTime('10:00');
    setApptDentistId(primaryDentist?.id || dentists[0]?.id || 1);
    setApptType('General Consultation');
    setApptReason('');
    setApptNotes('');
    setActiveEntryModal('appointment');
  };

  const openVisitModal = () => {
    setVisitDate(todayDateStr);
    setVisitDentistId(primaryDentist?.id || dentists[0]?.id || 1);
    setChiefComplaint('');
    setDiagnosisNotes('');
    setTreatmentSummary('');
    setActiveEntryModal('visit');
  };

  const openTreatmentModal = () => {
    setProcedureName('');
    setToothNumber('');
    setTreatmentCategory('Filling');
    setTreatmentCost('');
    setTreatmentStatus('Completed');
    setTreatmentVisitId(patientVisits[0]?.id || 0);
    setTreatmentNotes('');
    setActiveEntryModal('treatment');
  };

  const openPrescriptionModal = () => {
    setMedicationName('');
    setRxDosage('');
    setRxFrequency('');
    setRxDuration('');
    setRxVisitId(patientVisits[0]?.id || 0);
    setRxInstructions('');
    setActiveEntryModal('prescription');
  };

  const openFollowupModal = () => {
    setRecallDate('2026-09-18');
    setRecallReason('');
    setRecallVisitId(patientVisits[0]?.id || 0);
    setRecallNotes('');
    setActiveEntryModal('followup');
  };

  const handleSaveAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddAppointment || !apptReason.trim()) return;
    onAddAppointment({
      patientId: patient.id,
      dentistId: apptDentistId,
      date: apptDate || todayDateStr,
      time: formatTimeTo12h(apptTime),
      type: apptType.trim() || 'General Consultation',
      reason: apptReason.trim(),
      status: 'Scheduled',
      notes: apptNotes.trim(),
    });
    setActiveEntryModal(null);
  };

  const handleSaveVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddVisit || !chiefComplaint.trim() || !diagnosisNotes.trim()) return;
    onAddVisit({
      patientId: patient.id,
      dentistId: visitDentistId,
      appointmentId: patientAppointments[0]?.id || 0,
      visitDate: visitDate || todayDateStr,
      chiefComplaint: chiefComplaint.trim(),
      clinicalNotes: treatmentSummary.trim() || diagnosisNotes.trim(),
      diagnosisNotes: diagnosisNotes.trim(),
      treatmentSummary: treatmentSummary.trim() || 'Clinical evaluation completed.',
    });
    setActiveEntryModal(null);
  };

  const handleSaveTreatment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddTreatment || !procedureName.trim()) return;
    const formattedName = toothNumber.trim()
      ? `${procedureName.trim()} (${toothNumber.trim().startsWith('#') ? toothNumber.trim() : `#${toothNumber.trim()}`})`
      : procedureName.trim();
    const parsedCost = parseFloat(treatmentCost) || 0;
    onAddTreatment(
      {
        visitId: treatmentVisitId,
        name: formattedName,
        category: treatmentCategory,
        description: treatmentNotes.trim() || `${formattedName} procedure logged.`,
        cost: parsedCost,
        status: treatmentStatus,
        treatmentDate: todayDateStr,
      },
      {
        patientId: patient.id,
        dentistId: primaryDentist?.id || dentists[0]?.id || 1,
      }
    );
    setActiveEntryModal(null);
  };

  const handleSavePrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddPrescription || !medicationName.trim()) return;
    onAddPrescription(
      {
        visitId: rxVisitId,
        medicineName: medicationName.trim(),
        dosage: rxDosage.trim() || 'As directed',
        frequency: rxFrequency.trim() || 'Once daily',
        duration: rxDuration.trim() || '5 days',
        instructions: rxInstructions.trim() || 'Take after meals.',
      },
      {
        patientId: patient.id,
        dentistId: primaryDentist?.id || dentists[0]?.id || 1,
      }
    );
    setActiveEntryModal(null);
  };

  const handleSaveFollowup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddFollowup || !recallReason.trim()) return;
    onAddFollowup(
      {
        patientId: patient.id,
        visitId: recallVisitId,
        followupDate: recallDate || todayDateStr,
        reason: recallReason.trim(),
        status: 'Pending',
        notes: recallNotes.trim(),
      },
      {
        patientId: patient.id,
        dentistId: primaryDentist?.id || dentists[0]?.id || 1,
      }
    );
    setActiveEntryModal(null);
  };

  // Format allergies as visual pills
  const allergiesList = useMemo(() => {
    if (!patient.allergies || patient.allergies === 'None' || patient.allergies.toLowerCase() === 'none') {
      return [{ name: 'No Known Allergies', color: 'emerald' }];
    }
    return patient.allergies.split(',').map((a) => {
      const clean = a.trim();
      return {
        name: clean,
        color: clean.toLowerCase().includes('penicillin') ? 'rose' : 'sky',
      };
    });
  }, [patient.allergies]);

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top Header Bar matching reference image: < Patient Details + Center Tabs + Right Tools */}
      <div className="bg-white px-6 py-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="h-9 w-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 transition-colors shadow-2xs cursor-pointer"
            title="Back to previous view"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center">
              <span>Patient Details</span>
              <span className="ml-2.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                {patient.code}
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Electronic Dental Record & Comprehensive Clinical History
            </p>
          </div>
        </div>

        {/* Top Centered Tabs matching reference image */}
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl text-xs font-semibold self-start md:self-auto overflow-x-auto max-w-full">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'appointments', label: 'Appointments', count: patientAppointments.length },
            { id: 'records', label: 'Medical Reports', count: patientVisits.length },
            { id: 'treatments', label: 'Treatments', count: patientTreatments.length },
            { id: 'prescriptions', label: 'Prescriptions', count: patientPrescriptions.length },
            { id: 'imaging', label: 'Imaging' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-sky-100 text-sky-700' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Tools: Export & Notification */}
        <div className="flex items-center space-x-2 self-end md:self-auto">
          <button
            onClick={() => window.print()}
            className="h-9 w-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors shadow-2xs cursor-pointer"
            title="Print Patient Summary"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Clinical Entry Action Bar */}
      {(onAddAppointment || onAddVisit || onAddTreatment || onAddPrescription || onAddFollowup) && (
        <div className="bg-white px-5 py-3 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-500">
            Clinical Quick Entry for{' '}
            <span className="font-bold text-slate-800">
              {patient.firstName} {patient.lastName}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onAddAppointment && (
              <button
                type="button"
                onClick={openAppointmentModal}
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-2xs transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Book Appointment</span>
              </button>
            )}
            {onAddVisit && (
              <button
                type="button"
                onClick={openVisitModal}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-2xs transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Clinical Visit / Report</span>
              </button>
            )}
            {onAddTreatment && (
              <button
                type="button"
                onClick={openTreatmentModal}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Treatment</span>
              </button>
            )}
            {onAddPrescription && (
              <button
                type="button"
                onClick={openPrescriptionModal}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Prescription</span>
              </button>
            )}
            {onAddFollowup && (
              <button
                type="button"
                onClick={openFollowupModal}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule Recall</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: OVERVIEW (Follows exact structural layout of reference image) */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ======================================================== */}
          {/* LEFT SECTION (4 cols on lg, 12 on mobile)                */}
          {/* ======================================================== */}
          <div className="lg:col-span-4 space-y-5">
            {/* 1. Patient Profile Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
              {/* Profile Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3.5">
                  <div className="relative">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center text-lg font-bold shadow-xs">
                      {patient.firstName?.[0] || ''}
                      {patient.lastName?.[0] || ''}
                    </div>
                    <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {patient.firstName} {patient.lastName}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400">
                      {patient.gender}
                      {patient.dob ? `, ${patient.dob}` : ''}
                      {age !== null ? ` (${age} yrs)` : ''}
                    </p>
                    <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${patientStatusBadge.classes}`}>
                      {patientStatusBadge.label}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-1">
                  <button
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    title="Send Email / Reminder"
                  >
                    <Mail className="w-4 h-4" />
                  </button>
                  <button
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    title="Options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Primary Dentist, Patient ID & Blood Group Grid (Indian Dental Clinic Standard) */}
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                    Primary Dentist
                  </span>
                  <p className="font-bold text-slate-800 leading-tight truncate" title={primaryDentist ? primaryDentist.name : 'Unassigned'}>
                    {primaryDentist ? primaryDentist.name : 'Unassigned'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                    Patient ID
                  </span>
                  <p className="font-bold text-sky-700 leading-tight font-mono">
                    {patient.code}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                    Blood Group
                  </span>
                  <p className="font-bold text-rose-600 leading-tight">
                    {patient.bloodGroup || '—'}
                  </p>
                </div>
              </div>

              {/* Contact & Registration Info */}
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Phone:</span>
                  <span className="font-semibold text-slate-800">{patient.phone}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Email:</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[190px]" title={patient.email}>
                    {patient.email || 'Not provided'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Address:</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[190px]" title={patient.address}>
                    {patient.address || 'Not provided'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Emergency:</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[190px]" title={patient.emergencyContact}>
                    {patient.emergencyContact || 'None specified'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Registration:</span>
                  <span className="font-medium text-slate-700">{patient.registrationDate}</span>
                </div>
                {patient.insuranceProvider && (
                  <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                    <span className="text-slate-400">Insurance (Optional):</span>
                    <span className="font-medium text-slate-600">{patient.insuranceProvider}</span>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Allergies Card (styled like reference image) */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Allergies</h4>
              <div className="flex flex-wrap gap-2">
                {allergiesList.map((item, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-2 ${
                      item.color === 'rose'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : item.color === 'emerald'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-sky-50 text-sky-700 border border-sky-200'
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Latest Problems / Clinical Notes Card */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Latest Dental Findings
                </h4>
                <button
                  onClick={() => setActiveTab('records')}
                  className="text-xs text-sky-600 font-semibold hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="space-y-2">
                {patientVisits.length > 0 ? (
                  patientVisits.slice(0, 2).map((v) => (
                    <div
                      key={v.id}
                      onClick={() => setActiveTab('records')}
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between cursor-pointer border border-slate-100"
                    >
                      <div className="flex items-center space-x-2.5">
                        <div className="h-7 w-7 rounded-xl bg-white flex items-center justify-center text-sky-600 shadow-2xs">
                          <Info className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 line-clamp-1">
                            {v.diagnosisNotes || v.chiefComplaint}
                          </p>
                          <p className="text-[10px] text-slate-400">{v.visitDate}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  ))
                ) : (
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
                    {patient.medicalNotes || 'No acute active problems reported.'}
                  </div>
                )}
              </div>
            </div>

            {/* 4. Upcoming Appointment Card (matching reference image) */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-sky-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Upcoming Appointment
                  </h4>
                </div>
                {upcomingAppointment && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {upcomingAppointment.status}
                  </span>
                )}
              </div>

              {upcomingAppointment ? (
                <div className="space-y-3">
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">{upcomingAppointment.type}</h5>
                    <p className="text-[11px] text-slate-500">{upcomingAppointment.reason}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Attending Doctor</span>
                      <strong className="text-slate-800">
                        {dentists.find((d) => d.id === upcomingAppointment.dentistId)?.name ||
                          'Assigned Dentist'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Scheduled Date</span>
                      <strong className="text-slate-800">
                        {upcomingAppointment.date} • {upcomingAppointment.time}
                      </strong>
                    </div>
                  </div>

                  {/* Step by step chairside timeline checklist */}
                  <div className="space-y-2 pt-1 text-xs text-slate-600">
                    <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span>{upcomingAppointment.time} - Check-in & Oral Examination</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 rounded-full bg-sky-500" />
                      <span>Chairside Procedure & Clinical Treatment</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 rounded-full bg-slate-300" />
                      <span>Post-op Hygiene Instructions & Follow-up</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No upcoming appointments scheduled.</p>
              )}
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT SECTION (8 cols on lg, 12 on mobile)               */}
          {/* ======================================================== */}
          <div className="lg:col-span-8 space-y-6">
            {/* Top 3 Health & Clinical Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Card 1: Total Visits */}
              <div className="bg-white p-4.5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <div className="flex items-center space-x-1.5">
                    <Activity className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold">Total Visits</span>
                  </div>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      patientVisits.length > 0
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {patientVisits.length > 0 ? `${patientVisits.length} logged` : 'None'}
                  </span>
                </div>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {patientVisits.length}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {patientVisits.length === 1 ? 'visit' : 'visits'}
                  </span>
                </div>
              </div>

              {/* Card 2: Active Treatments */}
              <div className="bg-white p-4.5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <div className="flex items-center space-x-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold">Treatments</span>
                  </div>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      patientTreatments.length === 0
                        ? 'bg-slate-100 text-slate-500'
                        : patientTreatments.some((t) => t.status === 'In Progress')
                        ? 'bg-sky-50 text-sky-600'
                        : 'bg-emerald-50 text-emerald-600'
                    }`}
                  >
                    {patientTreatments.length === 0
                      ? 'None'
                      : patientTreatments.some((t) => t.status === 'In Progress')
                      ? 'Active'
                      : 'Completed'}
                  </span>
                </div>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {patientTreatments.length}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {patientTreatments.length === 1 ? 'procedure' : 'procedures'}
                  </span>
                </div>
              </div>

              {/* Card 3: Recall Alerts */}
              <div className="bg-white p-4.5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <div className="flex items-center space-x-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold">Recall Due</span>
                  </div>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700">
                    {pendingRecall ? 'Action' : 'Up to date'}
                  </span>
                </div>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {patientFollowups.filter((f) => f.status === 'Pending' || f.status === 'Contacted').length}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">pending</span>
                </div>
              </div>
            </div>

            {/* Middle Card: Dental Health Metrics Timeline (matching reference image line chart) */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Dental Health Metrics Timeline
                  </h3>
                  <p className="text-xs text-slate-400">
                    Longitudinal oral health progression & periodontal stability
                  </p>
                </div>

                {/* Filter chips matching reference image */}
                <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                  <button
                    onClick={() => setSelectedTimelineMetric('hygiene')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      selectedTimelineMetric === 'hygiene'
                        ? 'bg-sky-600 text-white font-bold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Hygiene %
                  </button>
                  <button
                    onClick={() => setSelectedTimelineMetric('periodontal')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      selectedTimelineMetric === 'periodontal'
                        ? 'bg-sky-600 text-white font-bold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Periodontal Depth
                  </button>
                  <button
                    onClick={() => setSelectedTimelineMetric('treatments')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      selectedTimelineMetric === 'treatments'
                        ? 'bg-sky-600 text-white font-bold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Expenditure
                  </button>
                </div>
              </div>

              {/* Area Line Chart or Empty State */}
              {timelineData.length === 0 ? (
                <div className="h-56 w-full rounded-2xl bg-slate-50/80 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-6 space-y-3">
                  <div className="h-10 w-10 rounded-2xl bg-white border border-slate-200/80 text-sky-600 flex items-center justify-center shadow-2xs">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      No longitudinal metrics recorded yet.
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Log a clinical visit to begin tracking oral health progression.
                    </p>
                  </div>
                  {onAddVisit && (
                    <button
                      type="button"
                      onClick={openVisitModal}
                      className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Clinical Visit</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="h-56 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData}>
                      <defs>
                        <linearGradient id="patientTimelineGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284C7" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#0284C7" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="year"
                        stroke="#94A3B8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: '#E2E8F0' }}
                      />
                      <YAxis
                        stroke="#94A3B8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        domain={['auto', 'auto']}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0F172A',
                          borderRadius: '12px',
                          border: 'none',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey={selectedTimelineMetric}
                        stroke="#0284C7"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#0284C7', strokeWidth: 2, stroke: '#fff' }}
                        fillOpacity={1}
                        fill="url(#patientTimelineGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Bottom Row: 2 Cards (Clinical Indicators / Labs + Risk Forecast) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Clinical Indicators / Labs */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
                      <FileText className="w-3.5 h-3.5 text-sky-600 mr-1.5" />
                      Clinical Periodontal & Lab Scores
                    </h4>
                  </div>

                  {!hasClinicalHistory ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-500 text-center py-8">
                      <p className="font-semibold text-slate-700">Pending Baseline Assessment</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Clinical indicators update automatically once a visit or procedure is recorded.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                          <span>Plaque & Hygiene Index</span>
                          <span className="font-bold text-slate-900">{hygieneScore ?? 0}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-sky-400 to-blue-600 h-full rounded-full"
                            style={{ width: `${hygieneScore ?? 0}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                          <span>Treatment Plan Completion</span>
                          <span className="font-bold text-slate-900">
                            {patientTreatments.filter((t) => t.status === 'Completed').length} /{' '}
                            {patientTreatments.length}
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-emerald-400 to-teal-600 h-full rounded-full"
                            style={{
                              width: `${
                                patientTreatments.length > 0
                                  ? Math.round(
                                      (patientTreatments.filter((t) => t.status === 'Completed').length /
                                        patientTreatments.length) *
                                        100
                                    )
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                          <span>Total Procedure Expenditure</span>
                          <span className="font-bold text-slate-900">
                            ₹{patientTreatments.reduce((s, t) => s + t.cost, 0).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                          <span>Active Prescriptions</span>
                          <span className="font-bold text-slate-900">{patientPrescriptions.length} on file</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Clinical Follow-up Summary banner */}
                <div
                  onClick={() => pendingRecall && onSelectFollowup && onSelectFollowup(pendingRecall)}
                  className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-100 flex items-center justify-between cursor-pointer hover:bg-sky-100/70 transition-colors"
                >
                  <div>
                    <h5 className="text-xs font-bold text-sky-900">Follow-up Care Status</h5>
                    <p className="text-[11px] text-sky-700 mt-0.5">
                      {pendingRecall
                        ? `Pending recall (${pendingRecall.followupDate}): ${pendingRecall.reason}`
                        : hasClinicalHistory
                        ? 'Routine recall is up to date; schedule next checkup when needed.'
                        : 'New patient intake ready; schedule initial examination.'}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-sky-600" />
                </div>
              </div>

              {/* Card 2: Clinical Attention Summary */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center mb-4">
                    <Shield className="w-3.5 h-3.5 text-sky-600 mr-1.5" />
                    Clinical Care & Precautions
                  </h4>

                  {!hasClinicalHistory ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-500 text-center py-12">
                      <p className="font-semibold text-slate-700">No Clinical Alerts Computed Yet</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Follow-up care indicators appear after the first clinical visit or treatment is logged.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <div>
                          <h5 className="text-xs font-bold text-slate-800">Open Treatments</h5>
                          <p className="text-[10px] text-slate-400">
                            {patientTreatments.filter((t) => t.status !== 'Completed').length > 0
                              ? 'In-progress or pending procedures'
                              : 'All logged procedures completed'}
                          </p>
                        </div>
                        <span className="text-sm font-black text-slate-900">
                          {patientTreatments.filter((t) => t.status !== 'Completed').length}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <div>
                          <h5 className="text-xs font-bold text-slate-800">Pending Follow-ups</h5>
                          <p className="text-[10px] text-slate-400">
                            {pendingRecall ? `Next due ${pendingRecall.followupDate}` : 'No pending recalls'}
                          </p>
                        </div>
                        <span className="text-sm font-black text-slate-900">
                          {patientFollowups.filter((f) => f.status === 'Pending' || f.status === 'Contacted').length}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <div>
                          <h5 className="text-xs font-bold text-slate-800">Allergy Precautions</h5>
                          <p className="text-[10px] text-slate-400">{patient.allergies || 'None recorded'}</p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            patient.allergies && patient.allergies.toLowerCase() !== 'none'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {patient.allergies && patient.allergies.toLowerCase() !== 'none' ? 'Flagged' : 'Clear'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPOINTMENTS */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Appointment History & Bookings ({patientAppointments.length} Records)
            </h3>
            {onAddAppointment && (
              <button
                type="button"
                onClick={openAppointmentModal}
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Book Appointment</span>
              </button>
            )}
          </div>

          {patientAppointments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-400 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Date & Time</th>
                    <th className="px-4 py-3">Attending Dentist</th>
                    <th className="px-4 py-3">Procedure Type</th>
                    <th className="px-4 py-3">Reason / Clinical Notes</th>
                    <th className="px-4 py-3 text-right">Status & Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patientAppointments.map((appt) => {
                    const dentist = dentists.find((d) => d.id === appt.dentistId);
                    return (
                      <tr key={appt.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3.5 font-bold text-slate-900 whitespace-nowrap">
                          {appt.date} • {appt.time}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-800">
                          {dentist ? dentist.name : 'Dentist'}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-sky-700">{appt.type}</td>
                        <td className="px-4 py-3.5 text-slate-500 max-w-xs truncate">{appt.reason}</td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end">
                            <AppointmentStatusActionGroup
                              appointment={appt}
                              onUpdateStatus={onUpdateAppointmentStatus}
                              size="sm"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic py-4">
              No appointments booked yet for this patient.
            </p>
          )}
        </div>
      )}

      {/* TAB 3: MEDICAL & DENTAL RECORDS */}
      {activeTab === 'records' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Clinical Encounters & Doctor Notes ({patientVisits.length} Records)
            </h3>
            {onAddVisit && (
              <button
                type="button"
                onClick={openVisitModal}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Clinical Visit</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {patientVisits.length > 0 ? (
              patientVisits.map((v) => (
                <div key={v.id} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-900 text-sm">{v.visitDate}</span>
                    <span className="text-slate-400">Clinical Visit #{v.id}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-slate-200/60">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Chief Complaint
                      </span>
                      <p className="font-medium text-slate-800">{v.chiefComplaint}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200/60">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Diagnosis
                      </span>
                      <p className="font-medium text-slate-800">{v.diagnosisNotes}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200/60">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Treatment Executed
                      </span>
                      <p className="font-medium text-sky-700">{v.treatmentSummary}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic py-4">No past clinical visits recorded.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: TREATMENTS */}
      {activeTab === 'treatments' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Treatment & Procedures Registry ({patientTreatments.length} Records)
            </h3>
            {onAddTreatment && (
              <button
                type="button"
                onClick={openTreatmentModal}
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Treatment</span>
              </button>
            )}
          </div>

          {patientTreatments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {patientTreatments.map((t) => {
                const linkedPayment = payments.find(
                  (p) => p.treatmentId === t.id && p.status === 'Paid'
                );
                const isPaid = t.paymentStatus === 'Paid' || Boolean(linkedPayment);
                const paidMethod = t.paymentMethod || linkedPayment?.method;
                const isSettling = settlingTreatmentId === t.id;
                const canCompleteAndPay =
                  (t.status === 'In Progress' || t.status === 'Pending') &&
                  !isPaid &&
                  Boolean(onCompleteTreatmentPayment);

                return (
                  <div
                    key={t.id}
                    className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{t.name}</h4>
                        <span className="text-[10px] text-slate-400 font-medium">{t.treatmentDate}</span>
                      </div>
                      <span className="text-sm font-black text-slate-900 tabular-nums shrink-0">
                        ₹{t.cost.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">{t.description}</p>
                    <div className="flex flex-wrap justify-between items-center gap-2 text-[11px] pt-1">
                      <span className="px-2 py-0.5 rounded-full font-bold bg-sky-50 text-sky-700 border border-sky-200">
                        {t.category}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        {t.status === 'Completed' && isPaid ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Completed • Paid ({paidMethod || 'Paid'})</span>
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full font-bold ${
                              t.status === 'Completed'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : t.status === 'Pending'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-sky-50 text-blue-700 border border-sky-200'
                            }`}
                          >
                            {t.status === 'Completed' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            <span>{t.status}</span>
                          </span>
                        )}

                        {canCompleteAndPay && !isSettling && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPaymentMethod('UPI');
                              setSettlingTreatmentId(t.id);
                            }}
                            className="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Complete &amp; Mark Paid
                          </button>
                        )}
                      </div>
                    </div>

                    {isSettling && onCompleteTreatmentPayment && (
                      <div className="pt-3 border-t border-slate-200/80 space-y-2.5 animate-in fade-in duration-150">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Select Payment Method
                          </span>
                          <button
                            type="button"
                            onClick={() => setSettlingTreatmentId(null)}
                            className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {(['UPI', 'Card', 'Cash', 'Bank Transfer'] as const).map((method) => (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setSelectedPaymentMethod(method)}
                              className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                                selectedPaymentMethod === method
                                  ? 'bg-slate-900 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {method}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onCompleteTreatmentPayment(t.id, selectedPaymentMethod);
                            setSettlingTreatmentId(null);
                          }}
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer tabular-nums"
                        >
                          Confirm ₹{t.cost.toLocaleString()} Payment
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic py-4">No treatments or procedures recorded yet.</p>
          )}
        </div>
      )}

      {/* TAB 5: PRESCRIPTIONS */}
      {activeTab === 'prescriptions' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Active & Historic Medications ({patientPrescriptions.length} Records)
            </h3>
            {onAddPrescription && (
              <button
                type="button"
                onClick={openPrescriptionModal}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Prescription</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {patientPrescriptions.length > 0 ? (
              patientPrescriptions.map((rx) => (
                <div
                  key={rx.id}
                  className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                >
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                      <Pill className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{rx.medicineName}</h4>
                      <p className="text-[11px] text-slate-500">
                        {rx.dosage} • {rx.frequency} • Duration: {rx.duration}
                      </p>
                    </div>
                  </div>
                  <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Instructions: </span>
                    {rx.instructions}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic py-4">No active prescriptions on file.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: IMAGING (Digital Radiographs) */}
      {activeTab === 'imaging' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Digital Dental Radiographs & X-Rays</h3>
            <span className="text-xs text-slate-400">0 Imaging Records Uploaded</span>
          </div>

          <p className="text-xs text-slate-400 italic py-4">
            No radiographs or intraoral scans uploaded for this patient yet.
          </p>
        </div>
      )}

      {/* ======================================================== */}
      {/* MANUAL CLINICAL DATA ENTRY MODALS                        */}
      {/* ======================================================== */}

      {/* 1. Book Appointment Modal */}
      {activeEntryModal === 'appointment' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setActiveEntryModal(null)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Book Appointment</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Patient: {patient.firstName} {patient.lastName} ({patient.code})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEntryModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAppointment} className="p-6 space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Time *</label>
                  <input
                    type="time"
                    required
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Attending Dentist *</label>
                  <select
                    value={apptDentistId}
                    onChange={(e) => setApptDentistId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden font-medium"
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
                    list="dental-appt-types"
                    value={apptType}
                    onChange={(e) => setApptType(e.target.value)}
                    placeholder="e.g. General Consultation"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                  <datalist id="dental-appt-types">
                    <option value="General Consultation" />
                    <option value="General Cleaning" />
                    <option value="Root Canal Treatment" />
                    <option value="Tooth Extraction" />
                    <option value="Surgical Extraction" />
                    <option value="Crown Placement" />
                    <option value="Orthodontic Review" />
                    <option value="Cosmetic Consultation" />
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
                  placeholder="e.g. Routine 6-month checkup or tooth sensitivity"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={apptNotes}
                  onChange={(e) => setApptNotes(e.target.value)}
                  placeholder="Optional reception or pre-op instructions..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveEntryModal(null)}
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
          </div>
        </div>
      )}

      {/* 2. Add Clinical Visit / Report Modal */}
      {activeEntryModal === 'visit' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setActiveEntryModal(null)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Add Clinical Visit / Report</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Patient: {patient.firstName} {patient.lastName} ({patient.code})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEntryModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveVisit} className="p-6 space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Visit Date *</label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Attending Dentist *</label>
                  <select
                    value={visitDentistId}
                    onChange={(e) => setVisitDentistId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden font-medium"
                  >
                    {dentists.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Chief Complaint *</label>
                <input
                  type="text"
                  required
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="e.g. Sensitivity in lower right molar when chewing"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Diagnosis Notes *</label>
                <input
                  type="text"
                  required
                  value={diagnosisNotes}
                  onChange={(e) => setDiagnosisNotes(e.target.value)}
                  placeholder="e.g. Class I occlusal caries on tooth #46"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Treatment Summary *</label>
                <textarea
                  rows={3}
                  required
                  value={treatmentSummary}
                  onChange={(e) => setTreatmentSummary(e.target.value)}
                  placeholder="Clinical findings, procedure executed, and follow-up plan..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveEntryModal(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-xs cursor-pointer"
                >
                  Save Clinical Visit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Add Treatment Modal */}
      {activeEntryModal === 'treatment' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setActiveEntryModal(null)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Add Treatment Procedure</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Patient: {patient.firstName} {patient.lastName} ({patient.code})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEntryModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTreatment} className="p-6 space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Procedure Name *</label>
                  <input
                    type="text"
                    required
                    value={procedureName}
                    onChange={(e) => setProcedureName(e.target.value)}
                    placeholder="e.g. Composite Restoration"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tooth #</label>
                  <input
                    type="text"
                    value={toothNumber}
                    onChange={(e) => setToothNumber(e.target.value)}
                    placeholder="e.g. 46"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={treatmentCategory}
                    onChange={(e) => setTreatmentCategory(e.target.value as TreatmentCategory)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden font-medium"
                  >
                    {(['Root Canal', 'Cleaning', 'Extraction', 'Orthodontic', 'Crown', 'Filling', 'Other'] as TreatmentCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Cost (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={treatmentCost}
                    onChange={(e) => setTreatmentCost(e.target.value)}
                    placeholder="2500"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={treatmentStatus}
                    onChange={(e) => setTreatmentStatus(e.target.value as 'In Progress' | 'Completed' | 'Pending')}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden font-medium"
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>

              {patientVisits.length > 0 && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Linked Clinical Visit</label>
                  <select
                    value={treatmentVisitId}
                    onChange={(e) => setTreatmentVisitId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden font-medium"
                  >
                    {patientVisits.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.visitDate} — {v.chiefComplaint}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clinical Notes</label>
                <textarea
                  rows={2}
                  value={treatmentNotes}
                  onChange={(e) => setTreatmentNotes(e.target.value)}
                  placeholder="Materials used, anesthesia, or chairside observations..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveEntryModal(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  Save Treatment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Add Prescription Modal */}
      {activeEntryModal === 'prescription' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setActiveEntryModal(null)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Prescribe Medication</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Patient: {patient.firstName} {patient.lastName} ({patient.code})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEntryModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePrescription} className="p-6 space-y-4 text-xs text-slate-700">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Medication Name *</label>
                <input
                  type="text"
                  required
                  value={medicationName}
                  onChange={(e) => setMedicationName(e.target.value)}
                  placeholder="e.g. Amoxicillin + Clavulanic Acid"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500/30 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Dosage *</label>
                  <input
                    type="text"
                    required
                    value={rxDosage}
                    onChange={(e) => setRxDosage(e.target.value)}
                    placeholder="e.g. 625 mg"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Frequency *</label>
                  <input
                    type="text"
                    required
                    value={rxFrequency}
                    onChange={(e) => setRxFrequency(e.target.value)}
                    placeholder="e.g. Twice daily (1-0-1)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duration *</label>
                  <input
                    type="text"
                    required
                    value={rxDuration}
                    onChange={(e) => setRxDuration(e.target.value)}
                    placeholder="e.g. 5 days"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500/30 focus:outline-hidden"
                  />
                </div>
              </div>

              {patientVisits.length > 0 && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Linked Clinical Visit</label>
                  <select
                    value={rxVisitId}
                    onChange={(e) => setRxVisitId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500/30 focus:outline-hidden font-medium"
                  >
                    {patientVisits.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.visitDate} — {v.chiefComplaint}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Patient Instructions</label>
                <textarea
                  rows={2}
                  value={rxInstructions}
                  onChange={(e) => setRxInstructions(e.target.value)}
                  placeholder="e.g. Take after meals. Complete full course."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500/30 focus:outline-hidden resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveEntryModal(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  Save Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* 5. Schedule Recall / Follow-up Modal */}
      {activeEntryModal === 'followup' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setActiveEntryModal(null)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Schedule Follow-up Recall</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Patient: {patient.firstName} {patient.lastName} ({patient.code})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEntryModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFollowup} className="p-6 space-y-4 text-xs text-slate-700">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Follow-up Date *</label>
                <input
                  type="date"
                  required
                  value={recallDate}
                  onChange={(e) => setRecallDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500/30 focus:outline-hidden"
                />
              </div>

              {patientVisits.length > 0 && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Linked Clinical Visit</label>
                  <select
                    value={recallVisitId}
                    onChange={(e) => setRecallVisitId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500/30 focus:outline-hidden font-medium"
                  >
                    {patientVisits.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.visitDate} — {v.chiefComplaint}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clinical Reason *</label>
                <input
                  type="text"
                  required
                  value={recallReason}
                  onChange={(e) => setRecallReason(e.target.value)}
                  placeholder="e.g. Post-op suture removal or 6-month prophylaxis"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={recallNotes}
                  onChange={(e) => setRecallNotes(e.target.value)}
                  placeholder="Follow-up instructions or outreach reminders..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500/30 focus:outline-hidden resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveEntryModal(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  Save Recall
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
