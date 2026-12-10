import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  Users,
  Clock,
  DollarSign,
  AlertCircle,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  PieChart as PieChartIcon,
  UserCheck,
  UserPlus,
  Plus,
} from 'lucide-react';

import {
  INITIAL_PATIENTS,
  INITIAL_DENTISTS,
  INITIAL_APPOINTMENTS,
  INITIAL_VISITS,
  INITIAL_TREATMENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_FOLLOWUPS,
  INITIAL_PAYMENTS,
} from './data/seedData';

import {
  Patient,
  Dentist,
  Appointment,
  Visit,
  Treatment,
  Prescription,
  Followup,
  Payment,
  AppointmentStatus,
  FollowupStatus,
  ActiveUser,
} from './types';

import { Sidebar, NavView } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { PatientDetailsView } from './components/PatientDetailsView';
import { AppointmentModal } from './components/AppointmentModal';
import { AppointmentStatusActionGroup } from './components/AppointmentStatusActionGroup';
import { FollowupModal } from './components/FollowupModal';
import { RevenueAnalyticsView } from './components/RevenueAnalyticsView';
import { PatientAnalyticsView } from './components/PatientAnalyticsView';
import { ScheduleView } from './components/ScheduleView';
import { RecallsView } from './components/RecallsView';
import { DentistsView } from './components/DentistsView';
import { TreatmentsView } from './components/TreatmentsView';
import { PrescriptionsView } from './components/PrescriptionsView';
import { AiAssistantModal } from './components/AiAssistantModal';
import { SettingsModal } from './components/SettingsModal';
import { UserProfileModal } from './components/UserProfileModal';
import { QuickReportModal } from './components/QuickReportModal';
import { AddPatientModal } from './components/AddPatientModal';
import { ProfileLoginView, computeUserInitials } from './components/ProfileLoginView';

const STORAGE_KEYS = {
  patients: 'dentalcare_patients',
  dentists: 'dentalcare_dentists',
  appointments: 'dentalcare_appointments',
  visits: 'dentalcare_visits',
  treatments: 'dentalcare_treatments',
  prescriptions: 'dentalcare_prescriptions',
  followups: 'dentalcare_followups',
  payments: 'dentalcare_payments',
  currentUser: 'dentalcare_current_user',
  adminProfile: 'dentalcare_admin_profile',
};

const CLINICAL_STORAGE_KEYS = [
  STORAGE_KEYS.patients,
  STORAGE_KEYS.appointments,
  STORAGE_KEYS.visits,
  STORAGE_KEYS.treatments,
  STORAGE_KEYS.prescriptions,
  STORAGE_KEYS.followups,
  STORAGE_KEYS.payments,
];

const DEMO_SEED_VERSION_KEY = 'dentalcare_indian_demo_v1';

function ensureIndianDemoSeedOnce() {
  try {
    if (window.localStorage.getItem(DEMO_SEED_VERSION_KEY) !== '1') {
      CLINICAL_STORAGE_KEYS.forEach((k) => window.localStorage.removeItem(k));
      window.localStorage.removeItem(STORAGE_KEYS.dentists);
      window.localStorage.setItem(DEMO_SEED_VERSION_KEY, '1');
    }
  } catch {
    // Ignore storage errors
  }
}

ensureIndianDemoSeedOnce();

const DEFAULT_ADMIN_USER: ActiveUser = {
  id: 'admin',
  name: 'Dr. Aris Thorne',
  email: 'aris.thorne@dentalcare.pro',
  phone: '+1 (555) 234-8901',
  role: 'Clinic Administrator',
  initials: 'AT',
  isAdmin: true,
};

function loadStoredData<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Active signed-in user session & administrator profile
  const [adminProfile, setAdminProfile] = useState<ActiveUser>(() =>
    loadStoredData(STORAGE_KEYS.adminProfile, DEFAULT_ADMIN_USER)
  );
  const [currentUser, setCurrentUser] = useState<ActiveUser | null>(() =>
    loadStoredData<ActiveUser | null>(STORAGE_KEYS.currentUser, DEFAULT_ADMIN_USER)
  );

  // Main reactive clinical data state backed by localStorage
  const [patients, setPatients] = useState<Patient[]>(() =>
    loadStoredData(STORAGE_KEYS.patients, INITIAL_PATIENTS)
  );
  const [dentists, setDentists] = useState<Dentist[]>(() =>
    loadStoredData(STORAGE_KEYS.dentists, INITIAL_DENTISTS)
  );
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    loadStoredData(STORAGE_KEYS.appointments, INITIAL_APPOINTMENTS)
  );
  const [visits, setVisits] = useState<Visit[]>(() =>
    loadStoredData(STORAGE_KEYS.visits, INITIAL_VISITS)
  );
  const [treatments, setTreatments] = useState<Treatment[]>(() =>
    loadStoredData(STORAGE_KEYS.treatments, INITIAL_TREATMENTS)
  );
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() =>
    loadStoredData(STORAGE_KEYS.prescriptions, INITIAL_PRESCRIPTIONS)
  );
  const [followups, setFollowups] = useState<Followup[]>(() =>
    loadStoredData(STORAGE_KEYS.followups, INITIAL_FOLLOWUPS)
  );
  const [payments, setPayments] = useState<Payment[]>(() =>
    loadStoredData(STORAGE_KEYS.payments, INITIAL_PAYMENTS)
  );

  // Persist changes to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(patients));
      window.localStorage.setItem(STORAGE_KEYS.dentists, JSON.stringify(dentists));
      window.localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
      window.localStorage.setItem(STORAGE_KEYS.visits, JSON.stringify(visits));
      window.localStorage.setItem(STORAGE_KEYS.treatments, JSON.stringify(treatments));
      window.localStorage.setItem(STORAGE_KEYS.prescriptions, JSON.stringify(prescriptions));
      window.localStorage.setItem(STORAGE_KEYS.followups, JSON.stringify(followups));
      window.localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
      window.localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
      window.localStorage.setItem(STORAGE_KEYS.adminProfile, JSON.stringify(adminProfile));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    patients,
    dentists,
    appointments,
    visits,
    treatments,
    prescriptions,
    followups,
    payments,
    currentUser,
    adminProfile,
  ]);

  // Active view navigation
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'schedule'
    | 'recalls'
    | 'revenue-analytics'
    | 'patient-analytics'
    | 'dentists'
    | 'treatments'
    | 'prescriptions'
    | 'visits'
  >('overview');

  // Modal dialog and detail states
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedFollowup, setSelectedFollowup] = useState<Followup | null>(null);
  const [showAiModal, setShowAiModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showQuickReport, setShowQuickReport] = useState<boolean>(false);
  const [showAddPatientModal, setShowAddPatientModal] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Today's date reference
  const todayDateStr = '2026-09-11';

  // Handler: Update appointment status (e.g. Confirmed, Completed, No-show, Cancelled)
  const handleUpdateAppointmentStatus = (
    appointmentId: number,
    newStatus: AppointmentStatus,
    notes?: string
  ) => {
    setAppointments((prev) =>
      prev.map((appt) => {
        if (appt.id === appointmentId) {
          return {
            ...appt,
            status: newStatus,
            notes: notes !== undefined ? notes : appt.notes,
          };
        }
        return appt;
      })
    );

    // If marked Completed, record billing payment if not already recorded for that date
    if (newStatus === 'Completed') {
      const appt = appointments.find((a) => a.id === appointmentId);
      if (appt) {
        const existingPayment = payments.find(
          (p) => p.patientId === appt.patientId && p.paymentDate.startsWith(appt.date)
        );
        if (!existingPayment) {
          const patientVisit = visits.find((v) => v.patientId === appt.patientId);
          setPayments((prev) => {
            const nextId = prev.length > 0 ? Math.max(...prev.map((p) => p.id)) + 1 : 1;
            const newPayment: Payment = {
              id: nextId,
              patientId: appt.patientId,
              visitId: patientVisit?.id || 0,
              amount: 2500,
              method: 'UPI',
              status: 'Paid',
              paymentDate: `${appt.date} ${appt.time}`,
            };
            return [newPayment, ...prev];
          });
        }
      }
    }
  };

  // Handler: Update follow-up status (e.g. Completed, Contacted, Rescheduled)
  const handleUpdateFollowup = (
    followupId: number,
    newStatus: FollowupStatus,
    notes: string,
    newDate?: string
  ) => {
    setFollowups((prev) =>
      prev.map((f) => {
        if (f.id === followupId) {
          return {
            ...f,
            status: newStatus,
            notes: notes,
            followupDate: newDate || f.followupDate,
          };
        }
        return f;
      })
    );
  };

  // Handler: Register new patient and open their profile immediately
  const handleAddPatient = (newPatient: Patient) => {
    setPatients((prev) => [newPatient, ...prev]);
    setShowAddPatientModal(false);
    setSelectedPatient(newPatient);
  };

  // Handler: Book appointment for a patient
  const handleAddAppointment = (apptData: Omit<Appointment, 'id'>) => {
    setAppointments((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((a) => a.id)) + 1 : 1;
      return [{ ...apptData, id: nextId }, ...prev];
    });
  };

  // Handler: Log clinical visit / report for a patient
  const handleAddVisit = (visitData: Omit<Visit, 'id'>) => {
    setVisits((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((v) => v.id)) + 1 : 1;
      return [{ ...visitData, id: nextId }, ...prev];
    });
  };

  // Handler: Add treatment procedure linked to patient's visit
  const handleAddTreatment = (
    treatmentData: Omit<Treatment, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => {
    let targetVisitId = treatmentData.visitId;
    if (!targetVisitId && fallbackPatientInfo) {
      const nextVisitId = visits.length > 0 ? Math.max(...visits.map((v) => v.id)) + 1 : 1;
      const autoVisit: Visit = {
        id: nextVisitId,
        patientId: fallbackPatientInfo.patientId,
        dentistId: fallbackPatientInfo.dentistId,
        appointmentId: 0,
        visitDate: treatmentData.treatmentDate || todayDateStr,
        chiefComplaint: `Procedure: ${treatmentData.name}`,
        clinicalNotes: treatmentData.description || 'Logged via patient treatment entry.',
        diagnosisNotes: treatmentData.category,
        treatmentSummary: treatmentData.name,
      };
      setVisits((prev) => [autoVisit, ...prev]);
      targetVisitId = nextVisitId;
    }

    setTreatments((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((t) => t.id)) + 1 : 1;
      return [{ ...treatmentData, id: nextId, visitId: targetVisitId }, ...prev];
    });
  };

  // Handler: Prescribe medication linked to patient's visit
  const handleAddPrescription = (
    rxData: Omit<Prescription, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => {
    let targetVisitId = rxData.visitId;
    if (!targetVisitId && fallbackPatientInfo) {
      const nextVisitId = visits.length > 0 ? Math.max(...visits.map((v) => v.id)) + 1 : 1;
      const autoVisit: Visit = {
        id: nextVisitId,
        patientId: fallbackPatientInfo.patientId,
        dentistId: fallbackPatientInfo.dentistId,
        appointmentId: 0,
        visitDate: todayDateStr,
        chiefComplaint: `Medication Prescribed: ${rxData.medicineName}`,
        clinicalNotes: rxData.instructions || 'Logged via prescription entry.',
        diagnosisNotes: 'Medication Management',
        treatmentSummary: `${rxData.medicineName} (${rxData.dosage})`,
      };
      setVisits((prev) => [autoVisit, ...prev]);
      targetVisitId = nextVisitId;
    }

    setPrescriptions((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((rx) => rx.id)) + 1 : 1;
      return [{ ...rxData, id: nextId, visitId: targetVisitId }, ...prev];
    });
  };

  // Handler: Schedule follow-up recall linked to patient's visit
  const handleAddFollowup = (
    followupData: Omit<Followup, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => {
    let targetVisitId = followupData.visitId;
    if (!targetVisitId && fallbackPatientInfo) {
      const nextVisitId = visits.length > 0 ? Math.max(...visits.map((v) => v.id)) + 1 : 1;
      const autoVisit: Visit = {
        id: nextVisitId,
        patientId: fallbackPatientInfo.patientId,
        dentistId: fallbackPatientInfo.dentistId,
        appointmentId: 0,
        visitDate: todayDateStr,
        chiefComplaint: `Recall Scheduled: ${followupData.reason}`,
        clinicalNotes: followupData.notes || 'Logged via follow-up recall entry.',
        diagnosisNotes: 'Recall & Monitoring',
        treatmentSummary: followupData.reason,
      };
      setVisits((prev) => [autoVisit, ...prev]);
      targetVisitId = nextVisitId;
    }

    setFollowups((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((f) => f.id)) + 1 : 1;
      return [{ ...followupData, id: nextId, visitId: targetVisitId }, ...prev];
    });
  };

  // Handler: Record billing payment linked to patient's visit
  const handleAddPayment = (
    paymentData: Omit<Payment, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => {
    let targetVisitId = paymentData.visitId;
    if (!targetVisitId && fallbackPatientInfo) {
      const nextVisitId = visits.length > 0 ? Math.max(...visits.map((v) => v.id)) + 1 : 1;
      const autoVisit: Visit = {
        id: nextVisitId,
        patientId: fallbackPatientInfo.patientId,
        dentistId: fallbackPatientInfo.dentistId,
        appointmentId: 0,
        visitDate: paymentData.paymentDate.slice(0, 10) || todayDateStr,
        chiefComplaint: 'Clinical Billing Settlement',
        clinicalNotes: `Payment recorded via ${paymentData.method}`,
        diagnosisNotes: 'Billing Encounter',
        treatmentSummary: `Settled ₹${paymentData.amount.toLocaleString()}`,
      };
      setVisits((prev) => [autoVisit, ...prev]);
      targetVisitId = nextVisitId;
    }

    setPayments((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((p) => p.id)) + 1 : 1;
      return [{ ...paymentData, id: nextId, visitId: targetVisitId }, ...prev];
    });
  };

  // Handler: Complete a treatment procedure and immediately record a Paid payment
  const handleCompleteTreatmentPayment = (
    treatmentId: number,
    paymentMethod: 'UPI' | 'Card' | 'Cash' | 'Bank Transfer'
  ) => {
    const targetTreatment = treatments.find((t) => t.id === treatmentId);
    if (!targetTreatment) return;

    const alreadyPaid =
      targetTreatment.paymentStatus === 'Paid' ||
      payments.some((p) => p.treatmentId === treatmentId && p.status === 'Paid');
    if (alreadyPaid) return;

    const linkedVisit = visits.find((v) => v.id === targetTreatment.visitId);
    const patientId = linkedVisit?.patientId || 0;

    setTreatments((prev) => {
      const nextTreatments = prev.map((t) =>
        t.id === treatmentId
          ? {
              ...t,
              status: 'Completed' as const,
              paymentStatus: 'Paid' as const,
              paymentMethod,
            }
          : t
      );
      try {
        window.localStorage.setItem(STORAGE_KEYS.treatments, JSON.stringify(nextTreatments));
      } catch {
        // Ignore storage errors
      }
      return nextTreatments;
    });

    setPayments((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((p) => p.id)) + 1 : 1;
      const newPayment: Payment = {
        id: nextId,
        patientId,
        visitId: targetTreatment.visitId,
        treatmentId: targetTreatment.id,
        amount: targetTreatment.cost,
        method: paymentMethod,
        status: 'Paid',
        paymentDate: todayDateStr,
      };
      const nextPayments = [newPayment, ...prev];
      try {
        window.localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(nextPayments));
      } catch {
        // Ignore storage errors
      }
      return nextPayments;
    });
  };

  // Handler: Add attending doctor (returns created Dentist for immediate sign-in)
  const handleAddDoctor = (doctorData: Omit<Dentist, 'id'>): Dentist => {
    const nextId = dentists.length > 0 ? Math.max(...dentists.map((d) => d.id)) + 1 : 1;
    const newDoctor: Dentist = { ...doctorData, id: nextId };
    setDentists((prev) => [...prev, newDoctor]);
    return newDoctor;
  };

  // Handler: Delete attending doctor profile cleanly
  const handleDeleteDentist = (dentistId: number) => {
    setDentists((prev) => {
      const updated = prev.filter((d) => d.id !== dentistId);
      try {
        window.localStorage.setItem(STORAGE_KEYS.dentists, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });

    if (currentUser?.dentistId === dentistId) {
      setCurrentUser(null);
      setSelectedPatient(null);
      setSelectedAppointment(null);
      setSelectedFollowup(null);
      setShowProfileModal(false);
      setShowSettingsModal(false);
      setShowAiModal(false);
      setShowQuickReport(false);
      setShowAddPatientModal(false);
    }
  };

  // Handler: Sign out to profile selection screen
  const handleSignOut = () => {
    setCurrentUser(null);
    setSelectedPatient(null);
    setSelectedAppointment(null);
    setSelectedFollowup(null);
    setShowProfileModal(false);
    setShowSettingsModal(false);
    setShowAiModal(false);
    setShowQuickReport(false);
    setShowAddPatientModal(false);
  };

  // Handler: Select user profile to enter clinical dashboard
  const handleSelectProfile = (user: ActiveUser) => {
    setCurrentUser(user);
    setSelectedPatient(null);
    setActiveTab('overview');
  };

  // Handler: Sync edited profile details with active user & dentist/admin state
  const handleUpdateCurrentUser = (updates: Partial<ActiveUser>) => {
    if (!currentUser) return;
    const updatedName = updates.name ?? currentUser.name;
    const nextUser: ActiveUser = {
      ...currentUser,
      ...updates,
      initials: computeUserInitials(updatedName),
    };
    setCurrentUser(nextUser);

    if (nextUser.isAdmin) {
      setAdminProfile(nextUser);
    } else if (nextUser.dentistId) {
      setDentists((prev) =>
        prev.map((d) =>
          d.id === nextUser.dentistId
            ? {
                ...d,
                name: nextUser.name,
                email: nextUser.email,
                phone: nextUser.phone,
              }
            : d
        )
      );
    }
  };

  // Handler: Reset all patient/clinical demo data back to blank state (keeping dentist profiles intact)
  const handleResetAllData = () => {
    setPatients([]);
    setAppointments([]);
    setVisits([]);
    setTreatments([]);
    setPrescriptions([]);
    setFollowups([]);
    setPayments([]);
    setSelectedPatient(null);
    setSelectedAppointment(null);
    setSelectedFollowup(null);
    try {
      CLINICAL_STORAGE_KEYS.forEach((k) => window.localStorage.setItem(k, JSON.stringify([])));
    } catch {
      // Ignore storage errors
    }
  };

  // Handler: Load realistic Indian dental clinic sample dataset across all modules
  const handleLoadSampleData = () => {
    setDentists(INITIAL_DENTISTS);
    setPatients(INITIAL_PATIENTS);
    setAppointments(INITIAL_APPOINTMENTS);
    setVisits(INITIAL_VISITS);
    setTreatments(INITIAL_TREATMENTS);
    setPrescriptions(INITIAL_PRESCRIPTIONS);
    setFollowups(INITIAL_FOLLOWUPS);
    setPayments(INITIAL_PAYMENTS);
    setSelectedPatient(null);
    setSelectedAppointment(null);
    setSelectedFollowup(null);
    try {
      window.localStorage.setItem(STORAGE_KEYS.dentists, JSON.stringify(INITIAL_DENTISTS));
      window.localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(INITIAL_PATIENTS));
      window.localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(INITIAL_APPOINTMENTS));
      window.localStorage.setItem(STORAGE_KEYS.visits, JSON.stringify(INITIAL_VISITS));
      window.localStorage.setItem(STORAGE_KEYS.treatments, JSON.stringify(INITIAL_TREATMENTS));
      window.localStorage.setItem(STORAGE_KEYS.prescriptions, JSON.stringify(INITIAL_PRESCRIPTIONS));
      window.localStorage.setItem(STORAGE_KEYS.followups, JSON.stringify(INITIAL_FOLLOWUPS));
      window.localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(INITIAL_PAYMENTS));
    } catch {
      // Ignore storage errors
    }
  };

  // Dynamic KPI Metrics calculations
  const totalPatientsCount = patients.length;

  const newPatientsThisMonth = useMemo(() => {
    const currentMonthPrefix = todayDateStr.slice(0, 7);
    return patients.filter((p) => p.registrationDate.startsWith(currentMonthPrefix)).length;
  }, [patients, todayDateStr]);

  const todayAppointments = useMemo(() => {
    return appointments.filter((a) => a.date === todayDateStr);
  }, [appointments, todayDateStr]);

  const confirmedTodayCount = todayAppointments.filter((a) => a.status === 'Confirmed').length;

  const pendingFollowups = useMemo(() => {
    return followups.filter((f) => f.status === 'Pending' || f.status === 'Contacted');
  }, [followups]);

  const overdueFollowups = useMemo(() => {
    const todayMs = new Date(todayDateStr).getTime();
    return pendingFollowups.filter((f) => {
      const targetMs = new Date(f.followupDate).getTime();
      return targetMs < todayMs;
    });
  }, [pendingFollowups, todayDateStr]);

  const paidPayments = useMemo(() => {
    return payments.filter((p) => p.status === 'Paid');
  }, [payments]);

  const settledRevenue = useMemo(() => {
    return paidPayments.reduce((sum, p) => sum + p.amount, 0);
  }, [paidPayments]);

  // Dynamic Top Clinical Procedures & Patient Ratios for Overview strip
  const topProcedures = useMemo(() => {
    const catMap = new Map<string, number>();
    treatments.forEach((t) => {
      catMap.set(t.category, (catMap.get(t.category) || 0) + t.cost);
    });
    return Array.from(catMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([category, cost]) => ({ category, cost }));
  }, [treatments]);

  const demographicSnapshot = useMemo(() => {
    if (patients.length === 0) {
      return { femalePct: 0, malePct: 0, retentionPct: 0 };
    }
    const femaleCount = patients.filter((p) => p.gender === 'Female').length;
    const maleCount = patients.filter((p) => p.gender === 'Male').length;
    const apptCounts = new Map<number, number>();
    appointments.forEach((a) => {
      apptCounts.set(a.patientId, (apptCounts.get(a.patientId) || 0) + 1);
    });
    let returning = 0;
    apptCounts.forEach((c) => {
      if (c > 1) returning++;
    });
    return {
      femalePct: Math.round((femaleCount / patients.length) * 100),
      malePct: Math.round((maleCount / patients.length) * 100),
      retentionPct: Math.round((returning / patients.length) * 100),
    };
  }, [patients, appointments]);

  // Map activeTab to Sidebar nav identifier
  const currentNavView = useMemo((): NavView => {
    if (activeTab === 'overview') return 'overview';
    if (activeTab === 'schedule') return 'appointments';
    if (activeTab === 'recalls') return 'followups';
    if (activeTab === 'revenue-analytics') return 'analytics';
    if (activeTab === 'patient-analytics') return 'patients';
    if (activeTab === 'dentists') return 'dentists';
    if (activeTab === 'treatments') return 'treatments';
    if (activeTab === 'prescriptions') return 'prescriptions';
    if (activeTab === 'visits') return 'visits';
    return 'overview';
  }, [activeTab]);

  // Sidebar navigation handler
  const handleSidebarNavigate = (view: NavView) => {
    setSelectedPatient(null);
    if (view === 'overview') setActiveTab('overview');
    else if (view === 'patients') setActiveTab('patient-analytics');
    else if (view === 'appointments') setActiveTab('schedule');
    else if (view === 'dentists') setActiveTab('dentists');
    else if (view === 'visits') setActiveTab('visits');
    else if (view === 'treatments') setActiveTab('treatments');
    else if (view === 'prescriptions') setActiveTab('prescriptions');
    else if (view === 'followups') setActiveTab('recalls');
    else if (view === 'analytics') setActiveTab('revenue-analytics');
    else if (view === 'ai-assistant') setShowAiModal(true);
    else if (view === 'settings') setShowSettingsModal(true);
    else if (view === 'profile') setShowProfileModal(true);
  };

  if (!currentUser) {
    return (
      <ProfileLoginView
        dentists={dentists}
        adminProfile={adminProfile}
        onSelectProfile={handleSelectProfile}
        onAddDoctor={handleAddDoctor}
        onDeleteDentist={handleDeleteDentist}
        totalPatientsCount={totalPatientsCount}
        todayAppointmentsCount={todayAppointments.length}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F4F6F9] flex flex-row font-sans text-slate-800 antialiased selection:bg-sky-100">
      {/* 1. SLIM SIDEBAR (Matching reference image) */}
      <Sidebar
        currentView={currentNavView}
        onNavigate={handleSidebarNavigate}
        onOpenQuickReport={() => setShowQuickReport(true)}
        pendingRecallsCount={overdueFollowups.length}
        currentUser={currentUser}
      />

      {/* 2. MAIN APP CONTENT CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-y-auto overflow-x-hidden">
        {/* TOP NAVBAR (Matching reference image breadcrumbs, tabs & controls) */}
        <TopNavbar
          title={
            selectedPatient
              ? `${selectedPatient.firstName} ${selectedPatient.lastName}`
              : activeTab === 'overview'
              ? 'Clinic Overview'
              : activeTab === 'schedule'
              ? "Operatory Schedule & Appointments"
              : activeTab === 'recalls'
              ? 'Recall Alerts & Triage'
              : activeTab === 'revenue-analytics'
              ? 'Financial Analytics'
              : activeTab === 'patient-analytics'
              ? 'Patient Directory & Demographics'
              : activeTab === 'dentists'
              ? 'Clinical Specialists'
              : activeTab === 'treatments'
              ? 'Treatment Procedures'
              : activeTab === 'prescriptions'
              ? 'Medications & Prescriptions'
              : 'Clinical Records'
          }
          subtitle={
            selectedPatient
              ? `Patient ID: ${selectedPatient.code}`
              : 'DentalCare Pro Practice Management'
          }
          breadcrumbs={
            selectedPatient
              ? [
                  { label: 'Dashboard', action: () => setSelectedPatient(null) },
                  { label: 'Patients', action: () => { setSelectedPatient(null); setActiveTab('patient-analytics'); } },
                  { label: `${selectedPatient.firstName} ${selectedPatient.lastName}` },
                ]
              : [{ label: 'Dashboard' }, { label: 'DentalCare Pro' }]
          }
          onBack={selectedPatient ? () => setSelectedPatient(null) : undefined}
          onTabChange={(tabId) => {
            setSelectedPatient(null);
            setActiveTab(tabId as any);
          }}
          pendingRecallsCount={overdueFollowups.length}
          onOpenNotifications={() => setShowAiModal(true)}
          searchQuery={searchQuery}
          onSearchChange={(q) => setSearchQuery(q)}
          patients={patients}
          appointments={appointments}
          dentists={dentists}
          followups={followups}
          onSelectPatient={(pat) => setSelectedPatient(pat)}
          onSelectAppointment={(appt) => setSelectedAppointment(appt)}
          onSelectDentist={(dentist) => {
            setSelectedPatient(null);
            setActiveTab('dentists');
          }}
          onOpenProfile={() => setShowProfileModal(true)}
          onOpenTeam={() => {
            setSelectedPatient(null);
            setActiveTab('dentists');
          }}
          onOpenSettings={() => setShowSettingsModal(true)}
          onOpenAiModal={() => setShowAiModal(true)}
          onNavigateRecalls={() => {
            setSelectedPatient(null);
            setActiveTab('recalls');
          }}
          onNavigateSchedule={() => {
            setSelectedPatient(null);
            setActiveTab('schedule');
          }}
          onOpenAddPatient={() => setShowAddPatientModal(true)}
          currentUser={currentUser}
          onSignOut={handleSignOut}
        />

        {/* MAIN BODY AREA */}
        <main className="flex-1 p-5 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ======================================================== */}
          {/* CONDITIONAL VIEW: PATIENT DETAILS (Matching image.png)   */}
          {/* ======================================================== */}
          {selectedPatient ? (
            <PatientDetailsView
              patient={selectedPatient}
              dentists={dentists}
              appointments={appointments}
              visits={visits}
              treatments={treatments}
              prescriptions={prescriptions}
              followups={followups}
              payments={payments}
              todayDateStr={todayDateStr}
              onBack={() => setSelectedPatient(null)}
              onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
              onSelectAppointment={(appt) => setSelectedAppointment(appt)}
              onSelectFollowup={(f) => setSelectedFollowup(f)}
              onAddAppointment={handleAddAppointment}
              onAddVisit={handleAddVisit}
              onAddTreatment={handleAddTreatment}
              onAddPrescription={handleAddPrescription}
              onAddFollowup={handleAddFollowup}
              onCompleteTreatmentPayment={handleCompleteTreatmentPayment}
            />
          ) : activeTab === 'overview' ? (
            /* ======================================================== */
            /* VIEW 1: CLINICAL OVERVIEW (Redesigned with SaaS cards)   */
            /* ======================================================== */
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* TOP ROW: 4 ELEGANT KPI CARDS (Matching reference image) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                {/* Metric 1: Total Patients */}
                <div
                  id="stat-patients-card"
                  onClick={() => setActiveTab('patient-analytics')}
                  className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-sky-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="h-8 w-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-700">Total Patients</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                      {totalPatientsCount === 0 ? '0 this mo' : `+${newPatientsThisMonth} this mo`}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-baseline space-x-1.5">
                      <span className="text-3xl font-black text-slate-900 tracking-tight">
                        {totalPatientsCount}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">registered</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center group-hover:text-sky-600 transition-colors">
                      <span>View patient demographics</span>
                      <ArrowUpRight className="w-3 h-3 ml-0.5" />
                    </p>
                  </div>
                </div>

                {/* Metric 2: Today's Appointments */}
                <div
                  id="stat-appointments-card"
                  onClick={() => setActiveTab('schedule')}
                  className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-sky-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="h-8 w-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-700">Today's Schedule</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-100">
                      {confirmedTodayCount} confirmed
                    </span>
                  </div>
                  <div>
                    <div className="flex items-baseline space-x-1.5">
                      <span className="text-3xl font-black text-slate-900 tracking-tight">
                        {todayAppointments.length}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">appointments</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center group-hover:text-sky-600 transition-colors">
                      <span>Open operatory queue</span>
                      <ArrowUpRight className="w-3 h-3 ml-0.5" />
                    </p>
                  </div>
                </div>

                {/* Metric 3: Pending Follow-up Recalls */}
                <div
                  id="stat-recalls-card"
                  onClick={() => setActiveTab('recalls')}
                  className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-sky-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="h-8 w-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                        <Clock className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-700">Recall Alerts</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-100">
                      {overdueFollowups.length} overdue
                    </span>
                  </div>
                  <div>
                    <div className="flex items-baseline space-x-1.5">
                      <span className="text-3xl font-black text-slate-900 tracking-tight">
                        {pendingFollowups.length}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">recalls</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center group-hover:text-rose-600 transition-colors">
                      <span>Triage recall list</span>
                      <ArrowUpRight className="w-3 h-3 ml-0.5" />
                    </p>
                  </div>
                </div>

                {/* Metric 4: Total Settled Revenue */}
                <div
                  id="stat-revenue-card"
                  onClick={() => setActiveTab('revenue-analytics')}
                  className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-sky-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-700">Total Settled Revenue</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                      {paidPayments.length} paid
                    </span>
                  </div>
                  <div>
                    <div className="flex items-baseline space-x-1.5">
                      <span className="text-3xl font-black text-slate-900 tracking-tight">
                        ₹{settledRevenue.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">net settled</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center group-hover:text-emerald-600 transition-colors">
                      <span>View financial ledger</span>
                      <ArrowUpRight className="w-3 h-3 ml-0.5" />
                    </p>
                  </div>
                </div>
              </div>

              {/* AI ASSISTANT CLINICAL ALERT BANNER (Matching reference image AI report banner) */}
              <div
                onClick={() => setShowAiModal(true)}
                className="bg-gradient-to-r from-sky-50 via-white to-sky-50/40 p-4.5 rounded-3xl border border-sky-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 cursor-pointer hover:border-sky-300 transition-colors group"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="h-10 w-10 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-sky-900">
                        Clinical AI Practice Summary
                      </h4>
                      <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-sky-200/80 text-sky-800">
                        Automated Audit
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      The clinical assistant identified <strong>{overdueFollowups.length} overdue follow-ups</strong>{' '}
                      requiring immediate phone triage, and <strong>{todayAppointments.length} scheduled chairside patients</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-auto text-xs font-bold text-sky-700 group-hover:translate-x-1 transition-transform">
                  <span>View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>

              {/* MAIN CONTENT GRID: 2 COLS APPOINTMENTS + 1 COL RECALLS & WORKLOAD */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 2 Cols: Today's Appointment Schedule */}
                <div className="lg:col-span-2 space-y-6">
                  <div
                    id="today-agenda-card"
                    className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden"
                  >
                    <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Today's Operatory Schedule
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Friday, September 11, 2026 • {todayAppointments.length} Patient Bookings
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('schedule')}
                        className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 transition-colors border border-sky-200 flex items-center space-x-1 cursor-pointer"
                      >
                        <span>Full Schedule</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {todayAppointments.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                          <thead className="bg-slate-50/70 text-slate-400 font-semibold border-b border-slate-100">
                            <tr>
                              <th className="px-5 py-3.5">Time</th>
                              <th className="px-5 py-3.5">Patient Details</th>
                              <th className="px-5 py-3.5">Dentist</th>
                              <th className="px-5 py-3.5">Procedure Type</th>
                              <th className="px-5 py-3.5 text-right">Status & Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {todayAppointments.map((appt) => {
                              const patient = patients.find((p) => p.id === appt.patientId);
                              const dentist = dentists.find((d) => d.id === appt.dentistId);
                              return (
                                <tr
                                  key={appt.id}
                                  className="hover:bg-sky-50/40 transition-colors cursor-pointer"
                                  onClick={() => setSelectedAppointment(appt)}
                                >
                                  <td className="px-5 py-4 font-bold text-slate-900 whitespace-nowrap">
                                    {appt.time}
                                  </td>
                                  <td className="px-5 py-4 whitespace-nowrap">
                                    <div
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (patient) setSelectedPatient(patient);
                                      }}
                                      className="font-bold text-slate-900 hover:text-sky-600 transition-colors"
                                    >
                                      {patient
                                        ? `${patient.firstName} ${patient.lastName}`
                                        : `Patient #${appt.patientId}`}
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-mono">
                                      {patient?.code}
                                    </div>
                                  </td>
                                  <td className="px-5 py-4 text-slate-700 whitespace-nowrap font-medium">
                                    {dentist ? dentist.name : 'Dentist'}
                                  </td>
                                  <td className="px-5 py-4 text-slate-800 whitespace-nowrap font-semibold text-sky-800">
                                    {appt.type}
                                  </td>
                                  <td className="px-5 py-4 text-right whitespace-nowrap">
                                    <div
                                      className="flex items-center justify-end space-x-1.5"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <AppointmentStatusActionGroup
                                        appointment={appt}
                                        onUpdateStatus={handleUpdateAppointmentStatus}
                                        size="sm"
                                      />
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedAppointment(appt);
                                        }}
                                        className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-[10px] font-semibold transition-colors cursor-pointer"
                                      >
                                        Manage
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-8 text-center space-y-3">
                        <p className="text-xs font-semibold text-slate-700">
                          No appointments booked for today yet.
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Register a new patient or schedule a chairside appointment to populate today's agenda.
                        </p>
                        <div className="flex items-center justify-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setShowAddPatientModal(true)}
                            className="px-3.5 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>+ New Patient</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('schedule')}
                            className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Book Appointment</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Quick Interactive Analytics Strip */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Treatment breakdown */}
                    <div
                      onClick={() => setActiveTab('revenue-analytics')}
                      className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-sky-300 hover:shadow-sm transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <PieChartIcon className="w-4 h-4 text-emerald-600" />
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                            Top Clinical Procedures
                          </h4>
                        </div>
                        <span className="text-[11px] font-bold text-sky-600 flex items-center">
                          Analytics <ArrowUpRight className="w-3 h-3 ml-0.5" />
                        </span>
                      </div>
                      {topProcedures.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          {topProcedures.map((item) => (
                            <span
                              key={item.category}
                              className="px-2 py-1 bg-sky-50 text-sky-700 rounded-xl font-medium border border-sky-100"
                            >
                              {item.category} (₹
                              {item.cost >= 1000 ? `${(item.cost / 1000).toFixed(1)}k` : item.cost})
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">
                          No procedures logged yet.
                        </p>
                      )}
                    </div>

                    {/* Practice Demographic Snapshot */}
                    <div
                      onClick={() => setActiveTab('patient-analytics')}
                      className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-sky-300 hover:shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Users className="w-4 h-4 text-sky-600" />
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                            Patient Retention & Ratio
                          </h4>
                        </div>
                        <span className="text-[11px] font-bold text-sky-600 flex items-center">
                          Directory <ArrowUpRight className="w-3 h-3 ml-0.5" />
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="bg-slate-50 p-2 rounded-xl">
                          <span className="text-slate-400 text-[10px] block">Female</span>
                          <strong className="text-rose-600 font-bold">{demographicSnapshot.femalePct}%</strong>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-xl">
                          <span className="text-slate-400 text-[10px] block">Male</span>
                          <strong className="text-sky-600 font-bold">{demographicSnapshot.malePct}%</strong>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-xl">
                          <span className="text-slate-400 text-[10px] block">Retention</span>
                          <strong className="text-emerald-600 font-bold">{demographicSnapshot.retentionPct}%</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 1 Col: Recalls & Specialist Dentists */}
                <div className="space-y-6">
                  {/* Urgent Follow-up Recalls Summary */}
                  <div
                    id="overview-overdue-card"
                    className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
                        <AlertCircle className="w-4 h-4 text-rose-500 mr-1.5" />
                        Overdue Recalls
                      </h4>
                      <button
                        onClick={() => setActiveTab('recalls')}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
                      >
                        {overdueFollowups.length} Overdue ➔
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {overdueFollowups.length > 0 ? (
                        overdueFollowups.map((recall) => {
                          const patient = patients.find((p) => p.id === recall.patientId);
                          const targetMs = new Date(recall.followupDate).getTime();
                          const todayMs = new Date(todayDateStr).getTime();
                          const daysOffset = Math.round((todayMs - targetMs) / (1000 * 3600 * 24));

                          return (
                            <div
                              key={recall.id}
                              onClick={() => setSelectedFollowup(recall)}
                              className="p-3.5 rounded-2xl bg-rose-50/50 border border-rose-200/70 hover:bg-rose-100/60 transition-colors cursor-pointer space-y-1"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-slate-900">
                                  {patient
                                    ? `${patient.firstName} ${patient.lastName}`
                                    : `Patient #${recall.patientId}`}
                                </span>
                                <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.2 rounded-full">
                                  +{daysOffset}d
                                </span>
                              </div>
                              <p className="text-xs text-slate-700 font-medium">{recall.reason}</p>
                              <p className="text-[10px] text-slate-500 line-clamp-1">{recall.notes}</p>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-400">
                          No overdue follow-up recalls.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Specialist Dentists Chairside Status */}
                  <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
                        <UserCheck className="w-4 h-4 text-sky-600 mr-1.5" />
                        Doctors On Duty
                      </h4>
                      <button
                        onClick={() => setActiveTab('dentists')}
                        className="text-[11px] text-sky-600 font-bold hover:underline cursor-pointer"
                      >
                        Roster
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {dentists.map((d) => {
                        const doctorBookings = todayAppointments.filter((a) => a.dentistId === d.id);
                        return (
                          <div
                            key={d.id}
                            onClick={() => setActiveTab('dentists')}
                            className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-100 transition-colors"
                          >
                            <div className="flex items-center space-x-2.5">
                              <div className="h-8 w-8 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-xs">
                                {d.name.replace('Dr. ', '').split(' ').map((n) => n[0]).join('')}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-900">{d.name}</p>
                                <p className="text-[10px] text-slate-400">{d.specialization}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-bold text-slate-800 block">
                                {doctorBookings.length} pts
                              </span>
                              <span className="text-[9px] text-emerald-600 font-semibold">Active</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'schedule' ? (
            /* VIEW 2: TODAY'S SCHEDULE & QUEUE MANAGEMENT */
            <ScheduleView
              appointments={appointments}
              patients={patients}
              dentists={dentists}
              onUpdateStatus={handleUpdateAppointmentStatus}
              onSelectAppointment={(appt) => setSelectedAppointment(appt)}
              onSelectPatient={(pat) => setSelectedPatient(pat)}
              initialDateFilter="today"
              onAddAppointment={handleAddAppointment}
              onOpenAddPatient={() => setShowAddPatientModal(true)}
            />
          ) : activeTab === 'recalls' ? (
            /* VIEW 3: RECALL ALERTS & FOLLOW-UP TRIAGE */
            <RecallsView
              followups={followups}
              patients={patients}
              visits={visits}
              dentists={dentists}
              onUpdateFollowup={handleUpdateFollowup}
              onSelectFollowup={(f) => setSelectedFollowup(f)}
              onSelectPatient={(pat) => setSelectedPatient(pat)}
              initialFilter="all"
              onAddFollowup={handleAddFollowup}
              onOpenAddPatient={() => setShowAddPatientModal(true)}
            />
          ) : activeTab === 'revenue-analytics' ? (
            /* VIEW 4: FINANCIAL & REVENUE ANALYTICS */
            <RevenueAnalyticsView
              payments={payments}
              treatments={treatments}
              visits={visits}
              dentists={dentists}
              patients={patients}
              todayDateStr={todayDateStr}
              onBack={() => setActiveTab('overview')}
              onAddPayment={handleAddPayment}
              onOpenAddPatient={() => setShowAddPatientModal(true)}
            />
          ) : activeTab === 'patient-analytics' ? (
            /* VIEW 5: PATIENT ANALYTICS & DIRECTORY */
            <PatientAnalyticsView
              patients={patients}
              appointments={appointments}
              visits={visits}
              treatments={treatments}
              followups={followups}
              onBack={() => setActiveTab('overview')}
              onSelectPatient={(pat) => setSelectedPatient(pat)}
              onOpenAddPatient={() => setShowAddPatientModal(true)}
            />
          ) : activeTab === 'dentists' ? (
            /* VIEW 6: CLINICAL SPECIALISTS ROSTER */
            <DentistsView
              dentists={dentists}
              appointments={appointments}
              onSelectDentist={() => setActiveTab('schedule')}
              onAddDoctor={handleAddDoctor}
              onDeleteDentist={handleDeleteDentist}
            />
          ) : activeTab === 'treatments' ? (
            /* VIEW 7: TREATMENTS & PROCEDURES */
            <TreatmentsView
              treatments={treatments}
              visits={visits}
              patients={patients}
              dentists={dentists}
              payments={payments}
              todayDateStr={todayDateStr}
              onSelectPatient={(pat) => setSelectedPatient(pat)}
              onAddTreatment={handleAddTreatment}
              onCompleteTreatmentPayment={handleCompleteTreatmentPayment}
              onOpenAddPatient={() => setShowAddPatientModal(true)}
            />
          ) : activeTab === 'prescriptions' ? (
            /* VIEW 8: PRESCRIPTIONS & MEDICATIONS */
            <PrescriptionsView
              prescriptions={prescriptions}
              visits={visits}
              patients={patients}
              dentists={dentists}
              onSelectPatient={(pat) => setSelectedPatient(pat)}
              onAddPrescription={handleAddPrescription}
              onOpenAddPatient={() => setShowAddPatientModal(true)}
            />
          ) : (
            /* VIEW 9: CLINICAL ENCOUNTERS / VISITS */
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Clinical Encounters & Doctor Notes ({visits.length} Records)
              </h3>
              {visits.length > 0 ? (
                <div className="space-y-4">
                  {visits.map((v) => {
                    const patient = patients.find((p) => p.id === v.patientId);
                    return (
                      <div key={v.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-900">{v.visitDate}</span>
                          {patient && (
                            <button
                              onClick={() => setSelectedPatient(patient)}
                              className="font-bold text-sky-600 hover:underline cursor-pointer"
                            >
                              {patient.firstName} {patient.lastName} ({patient.code})
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                          <div className="bg-white p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 block font-bold">Chief Complaint</span>
                            <p className="font-medium text-slate-800">{v.chiefComplaint}</p>
                          </div>
                          <div className="bg-white p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 block font-bold">Diagnosis</span>
                            <p className="font-medium text-slate-800">{v.diagnosisNotes}</p>
                          </div>
                          <div className="bg-white p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 block font-bold">Treatment Executed</span>
                            <p className="font-medium text-sky-700">{v.treatmentSummary}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-400 italic">
                  No clinical visits recorded yet. Open a patient profile to log a clinical visit.
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ======================================================== */}
      {/* GLOBAL MODALS                                            */}
      {/* ======================================================== */}

      {/* Appointment Detail & Status Modal */}
      {selectedAppointment && (
        <AppointmentModal
          appointment={selectedAppointment}
          patient={patients.find((p) => p.id === selectedAppointment.patientId)}
          dentist={dentists.find((d) => d.id === selectedAppointment.dentistId)}
          onClose={() => setSelectedAppointment(null)}
          onUpdateStatus={handleUpdateAppointmentStatus}
          onViewPatient={(pat) => {
            setSelectedAppointment(null);
            setSelectedPatient(pat);
          }}
        />
      )}

      {/* Follow-up / Recall Modal */}
      {selectedFollowup && (
        <FollowupModal
          followup={selectedFollowup}
          patient={patients.find((p) => p.id === selectedFollowup.patientId)}
          visit={visits.find((v) => v.id === selectedFollowup.visitId)}
          onClose={() => setSelectedFollowup(null)}
          onUpdateFollowup={handleUpdateFollowup}
          onViewPatient={(pat) => {
            setSelectedFollowup(null);
            setSelectedPatient(pat);
          }}
        />
      )}

      {/* Clinical AI Assistant Intelligence Modal */}
      {showAiModal && (
        <AiAssistantModal
          onClose={() => setShowAiModal(false)}
          overdueRecalls={overdueFollowups}
          todayAppointments={todayAppointments}
          patients={patients}
          treatments={treatments}
          payments={payments}
          dentists={dentists}
          appointments={appointments}
          onNavigateRecalls={() => {
            setShowAiModal(false);
            setActiveTab('recalls');
          }}
          onNavigateSchedule={() => {
            setShowAiModal(false);
            setActiveTab('schedule');
          }}
          onSelectPatient={(pat) => {
            setShowAiModal(false);
            setSelectedPatient(pat);
          }}
        />
      )}

      {/* Clinic Settings Modal */}
      {showSettingsModal && (
        <SettingsModal
          onClose={() => setShowSettingsModal(false)}
          onResetAllData={handleResetAllData}
          onLoadSampleData={handleLoadSampleData}
          totalClinicalRecords={
            patients.length +
            appointments.length +
            visits.length +
            treatments.length +
            prescriptions.length +
            followups.length +
            payments.length
          }
        />
      )}

      {/* User Profile Modal */}
      {showProfileModal && (
        <UserProfileModal
          onClose={() => setShowProfileModal(false)}
          currentUser={currentUser}
          onUpdateCurrentUser={handleUpdateCurrentUser}
          onSignOut={handleSignOut}
        />
      )}

      {/* Floating Center Quick Report Modal */}
      <QuickReportModal
        isOpen={showQuickReport}
        onClose={() => setShowQuickReport(false)}
        todayDateStr={todayDateStr}
        appointments={appointments}
        patients={patients}
        followups={followups}
        treatments={treatments}
        dentists={dentists}
        onNavigateSchedule={() => {
          setShowQuickReport(false);
          setSelectedPatient(null);
          setActiveTab('schedule');
        }}
        onNavigateRecalls={() => {
          setShowQuickReport(false);
          setSelectedPatient(null);
          setActiveTab('recalls');
        }}
        onNavigateTreatments={() => {
          setShowQuickReport(false);
          setSelectedPatient(null);
          setActiveTab('treatments');
        }}
        onSelectPatient={(pat) => {
          setShowQuickReport(false);
          setSelectedPatient(pat);
        }}
        onSelectAppointment={(appt) => {
          setShowQuickReport(false);
          setSelectedAppointment(appt);
        }}
      />

      {/* Register New Patient Modal */}
      <AddPatientModal
        isOpen={showAddPatientModal}
        onClose={() => setShowAddPatientModal(false)}
        patients={patients}
        todayDateStr={todayDateStr}
        onAddPatient={handleAddPatient}
      />
    </div>
  );
}
