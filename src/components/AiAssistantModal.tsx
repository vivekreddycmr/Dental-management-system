import React from 'react';
import { Sparkles, X, AlertCircle, TrendingUp, ArrowRight, Clock } from 'lucide-react';
import { Followup, Appointment, Patient, Treatment, Payment, Dentist } from '../types';

interface AiAssistantModalProps {
  onClose: () => void;
  overdueRecalls: Followup[];
  todayAppointments: Appointment[];
  patients: Patient[];
  treatments?: Treatment[];
  payments?: Payment[];
  dentists?: Dentist[];
  appointments?: Appointment[];
  onNavigateRecalls: () => void;
  onNavigateSchedule: () => void;
  onSelectPatient: (patient: Patient) => void;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  onClose,
  overdueRecalls,
  todayAppointments,
  patients,
  treatments = [],
  payments = [],
  dentists = [],
  appointments = [],
  onNavigateRecalls,
  onNavigateSchedule,
}) => {
  // Compute real attending doctors active today
  const activeTodayDoctors = Array.from(
    new Set(
      todayAppointments
        .map((a) => dentists.find((d) => d.id === a.dentistId)?.name)
        .filter(Boolean)
    )
  ) as string[];

  // Compute real retention rate from appointments
  const patientAppointmentCounts = new Map<number, number>();
  appointments.forEach((a) => {
    patientAppointmentCounts.set(a.patientId, (patientAppointmentCounts.get(a.patientId) || 0) + 1);
  });
  let returningPatients = 0;
  patientAppointmentCounts.forEach((count) => {
    if (count > 1) returningPatients++;
  });
  const retentionRate = patients.length > 0 ? Math.round((returningPatients / patients.length) * 100) : 0;

  // Top treatment category
  const categoryTotals = new Map<string, number>();
  treatments.forEach((t) => {
    categoryTotals.set(t.category, (categoryTotals.get(t.category) || 0) + t.cost);
  });
  let topCategory = '';
  let topCategoryRevenue = 0;
  categoryTotals.forEach((rev, cat) => {
    if (rev > topCategoryRevenue) {
      topCategoryRevenue = rev;
      topCategory = cat;
    }
  });

  const totalSettledRevenue = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="fixed inset-0 cursor-pointer" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in zoom-in-95">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-11 w-11 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shadow-xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Clinical Practice Summary</h3>
              <p className="text-xs text-slate-400">Live Patient Safety & Practice Metrics</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {/* Audit Alert 1: Overdue Recalls */}
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80 space-y-2">
            <div className="flex items-center justify-between text-rose-800 font-bold">
              <span className="flex items-center">
                <AlertCircle className="w-4 h-4 mr-1.5 text-rose-600" />
                Follow-up Recall Status ({overdueRecalls.length} Overdue)
              </span>
              <button
                onClick={() => {
                  onClose();
                  onNavigateRecalls();
                }}
                className="text-[11px] font-bold text-rose-700 hover:underline flex items-center cursor-pointer"
              >
                Triage Now <ArrowRight className="w-3 h-3 ml-1" />
              </button>
            </div>
            <p className="text-slate-600 leading-relaxed">
              {overdueRecalls.length > 0
                ? `Detected ${overdueRecalls.length} patient recall${overdueRecalls.length === 1 ? '' : 's'} past their scheduled follow-up date requiring phone outreach.`
                : 'No overdue follow-up recalls recorded. All patient follow-ups are up to date.'}
            </p>
          </div>

          {/* Audit Alert 2: Today's Operatory Load */}
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200/80 space-y-2">
            <div className="flex items-center justify-between text-sky-900 font-bold">
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-1.5 text-sky-600" />
                Today's Operatory Schedule ({todayAppointments.length} Bookings)
              </span>
              <button
                onClick={() => {
                  onClose();
                  onNavigateSchedule();
                }}
                className="text-[11px] font-bold text-sky-700 hover:underline flex items-center cursor-pointer"
              >
                View Queue <ArrowRight className="w-3 h-3 ml-1" />
              </button>
            </div>
            <p className="text-slate-600 leading-relaxed">
              {todayAppointments.length > 0
                ? `${todayAppointments.length} appointment${todayAppointments.length === 1 ? '' : 's'} scheduled today${
                    activeTodayDoctors.length > 0 ? ` across ${activeTodayDoctors.join(', ')}` : ''
                  }.`
                : 'No appointments booked for today yet. Add a patient and schedule an operatory slot to begin.'}
            </p>
          </div>

          {/* Practice Metrics Insight */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center space-x-1.5 text-slate-800 font-bold">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Practice Hygiene & Revenue Retention</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              {patients.length === 0 && treatments.length === 0 && payments.length === 0
                ? 'Clinic ledger is currently blank (0 patients, ₹0 settled revenue). Metrics will populate automatically as records are entered.'
                : `${patients.length} registered patient${patients.length === 1 ? '' : 's'} (${retentionRate}% repeat booking retention) • ₹${totalSettledRevenue.toLocaleString()} net settled revenue${
                    topCategory ? ` • Top category: ${topCategory} (₹${topCategoryRevenue.toLocaleString()})` : ''
                  }.`}
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            Dismiss Report
          </button>
        </div>
      </div>
    </div>
  );
};
