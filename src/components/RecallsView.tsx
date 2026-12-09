import React, { useState, useMemo } from 'react';
import { Followup, Patient, Visit, Dentist, FollowupStatus } from '../types';
import {
  BellRing,
  AlertTriangle,
  CheckCircle2,
  Search,
  FileEdit,
  Plus,
  X,
  UserPlus,
} from 'lucide-react';

interface RecallsViewProps {
  followups: Followup[];
  patients: Patient[];
  visits: Visit[];
  dentists?: Dentist[];
  onUpdateFollowup: (followupId: number, status: FollowupStatus, notes: string, newDate?: string) => void;
  onSelectFollowup: (followup: Followup) => void;
  onSelectPatient: (patient: Patient) => void;
  initialFilter?: 'all' | 'overdue' | 'today' | 'upcoming' | 'completed';
  onAddFollowup?: (
    followup: Omit<Followup, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => void;
  onOpenAddPatient?: () => void;
}

export const RecallsView: React.FC<RecallsViewProps> = ({
  followups,
  patients,
  visits,
  dentists = [],
  onUpdateFollowup,
  onSelectFollowup,
  onSelectPatient,
  initialFilter = 'all',
  onAddFollowup,
  onOpenAddPatient,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'overdue' | 'today' | 'upcoming' | 'completed'>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');

  // Add Recall modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [patientId, setPatientId] = useState<number>(patients[0]?.id || 0);
  const [visitId, setVisitId] = useState<number>(0);
  const [followupDate, setFollowupDate] = useState<string>('2026-09-18');
  const [reason, setReason] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const todayStr = '2026-09-11';
  const todayMs = new Date(todayStr).getTime();

  const openAddModal = () => {
    const firstPid = patients[0]?.id || 0;
    const pVisits = visits.filter((v) => v.patientId === firstPid);
    setPatientId(firstPid);
    setVisitId(pVisits[0]?.id || 0);
    setFollowupDate('2026-09-18');
    setReason('');
    setNotes('');
    setShowAddModal(true);
  };

  const handleSaveRecall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddFollowup || !patientId || !reason.trim()) return;
    onAddFollowup(
      {
        patientId,
        visitId,
        followupDate: followupDate || todayStr,
        reason: reason.trim(),
        status: 'Pending',
        notes: notes.trim(),
      },
      {
        patientId,
        dentistId: dentists[0]?.id || 1,
      }
    );
    setShowAddModal(false);
  };

  const selectedPatientVisits = useMemo(() => {
    return visits.filter((v) => v.patientId === patientId);
  }, [visits, patientId]);

  const enrichedFollowups = useMemo(() => {
    return followups.map((f) => {
      const targetMs = new Date(f.followupDate).getTime();
      const diffDays = Math.round((todayMs - targetMs) / (1000 * 3600 * 24));
      const patient = patients.find((p) => p.id === f.patientId);
      const visit = visits.find((v) => v.id === f.visitId);

      let urgencyCategory: 'overdue' | 'today' | 'upcoming' | 'completed' = 'upcoming';
      if (f.status === 'Completed') {
        urgencyCategory = 'completed';
      } else if (diffDays > 0) {
        urgencyCategory = 'overdue';
      } else if (diffDays === 0) {
        urgencyCategory = 'today';
      } else {
        urgencyCategory = 'upcoming';
      }

      return {
        ...f,
        diffDays,
        urgencyCategory,
        patient,
        visit,
      };
    });
  }, [followups, patients, visits, todayMs]);

  const counts = useMemo(() => {
    return {
      all: enrichedFollowups.length,
      overdue: enrichedFollowups.filter((f) => f.urgencyCategory === 'overdue').length,
      today: enrichedFollowups.filter((f) => f.urgencyCategory === 'today').length,
      upcoming: enrichedFollowups.filter((f) => f.urgencyCategory === 'upcoming').length,
      completed: enrichedFollowups.filter((f) => f.urgencyCategory === 'completed').length,
    };
  }, [enrichedFollowups]);

  const filteredList = useMemo(() => {
    return enrichedFollowups.filter((item) => {
      if (filterTab !== 'all' && item.urgencyCategory !== filterTab) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const patientName = item.patient ? `${item.patient.firstName} ${item.patient.lastName}`.toLowerCase() : '';
        const patientCode = item.patient ? item.patient.code.toLowerCase() : '';
        const r = item.reason.toLowerCase();
        const n = item.notes.toLowerCase();

        if (!patientName.includes(q) && !patientCode.includes(q) && !r.includes(q) && !n.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [enrichedFollowups, filterTab, searchQuery]);

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Header Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-slate-900 flex items-center">
              <BellRing className="w-5 h-5 text-rose-600 mr-2" />
              Patient Recall & Follow-up Triage
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
              {counts.overdue} High Priority Overdue
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Post-op healing monitoring, suture removals, orthodontic reviews, and prophylaxis recalls
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-medium overflow-x-auto">
            <button
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                filterTab === 'all' ? 'bg-white text-blue-700 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Alerts ({counts.all})
            </button>
            <button
              onClick={() => setFilterTab('overdue')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                filterTab === 'overdue'
                  ? 'bg-white text-rose-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Overdue ({counts.overdue})
            </button>
            <button
              onClick={() => setFilterTab('today')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                filterTab === 'today'
                  ? 'bg-white text-amber-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Due Today ({counts.today})
            </button>
            <button
              onClick={() => setFilterTab('upcoming')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                filterTab === 'upcoming'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Upcoming ({counts.upcoming})
            </button>
            <button
              onClick={() => setFilterTab('completed')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                filterTab === 'completed'
                  ? 'bg-white text-emerald-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Completed ({counts.completed})
            </button>
          </div>

          {onAddFollowup && (
            <button
              type="button"
              onClick={openAddModal}
              className="bg-sky-600 hover:bg-sky-700 text-white rounded-full px-4 py-2 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule Recall</span>
            </button>
          )}
        </div>
      </div>

      {/* Main List Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/60">
          <span className="text-xs font-bold text-slate-700">
            Showing {filteredList.length} recalls in active queue
          </span>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recall, patient, notes..."
              className="text-xs pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 w-64"
            />
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredList.length > 0 ? (
            filteredList.map((item) => {
              const isOverdue = item.urgencyCategory === 'overdue';
              const isToday = item.urgencyCategory === 'today';
              const isCompleted = item.urgencyCategory === 'completed';

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectFollowup(item)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between hover:shadow-md ${
                    isOverdue
                      ? 'border-rose-200 bg-rose-50/30 hover:bg-rose-50/60'
                      : isToday
                      ? 'border-amber-200 bg-amber-50/30 hover:bg-amber-50/60'
                      : isCompleted
                      ? 'border-slate-200 bg-slate-50/40 opacity-80'
                      : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {isOverdue && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center">
                            <AlertTriangle className="w-3 h-3 mr-1 text-rose-600" />
                            +{item.diffDays}d Overdue
                          </span>
                        )}
                        {isToday && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            Due Today
                          </span>
                        )}
                        {!isOverdue && !isToday && !isCompleted && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                            In {-item.diffDays} days
                          </span>
                        )}
                        {isCompleted && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center">
                            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                            Completed
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400 font-medium">{item.followupDate}</span>
                      </div>

                      <span className="text-xs font-semibold text-slate-400">#REC-{item.id}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {item.patient
                            ? `${item.patient.firstName} ${item.patient.lastName}`
                            : `Patient #${item.patientId}`}
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          {item.patient?.code} • {item.patient?.phone}
                        </p>
                      </div>

                      {item.patient && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPatient(item.patient!);
                          }}
                          className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                        >
                          Profile
                        </button>
                      )}
                    </div>

                    <div className="bg-white/80 p-2.5 rounded-lg border border-slate-200/80 text-xs">
                      <span className="font-bold text-slate-700 block mb-0.5">Clinical Purpose:</span>
                      <p className="text-slate-800 font-medium">{item.reason}</p>
                    </div>

                    {item.notes && (
                      <p className="text-[11px] text-slate-500 italic line-clamp-2">
                        <strong>Notes:</strong> {item.notes}
                      </p>
                    )}
                  </div>

                  <div
                    className="pt-3 mt-3 border-t border-slate-200/80 flex items-center justify-between"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => onSelectFollowup(item)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center cursor-pointer"
                    >
                      <FileEdit className="w-3.5 h-3.5 mr-1" />
                      Edit / Reschedule
                    </button>

                    {!isCompleted ? (
                      <button
                        onClick={() =>
                          onUpdateFollowup(
                            item.id,
                            'Completed',
                            item.notes ? `${item.notes} (Completed on ${todayStr})` : `Completed on ${todayStr}`
                          )
                        }
                        className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center shadow-xs cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Mark Completed
                      </button>
                    ) : (
                      <span className="text-[11px] text-emerald-700 font-bold flex items-center">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" /> Resolved
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-2 py-10 text-center space-y-2.5">
              <p className="text-xs font-semibold text-slate-600">
                {followups.length === 0
                  ? 'No follow-up recalls scheduled yet.'
                  : 'No follow-up alerts found in this section.'}
              </p>
              {onAddFollowup && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="px-4 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Schedule Recall</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Schedule Recall Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setShowAddModal(false)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Schedule Follow-up Recall</h3>
                <p className="text-xs text-slate-400">Create a clinical follow-up reminder</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {patients.length === 0 ? (
              <div className="p-6 text-center space-y-3 text-xs">
                <p className="font-bold text-slate-700">Register a patient first</p>
                <p className="text-slate-400">A recall reminder must be linked to a registered patient.</p>
                {onOpenAddPatient && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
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
              <form onSubmit={handleSaveRecall} className="p-6 space-y-4 text-xs text-slate-700">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Patient *</label>
                  <select
                    required
                    value={patientId}
                    onChange={(e) => {
                      const nextPid = Number(e.target.value);
                      setPatientId(nextPid);
                      const pVisits = visits.filter((v) => v.patientId === nextPid);
                      setVisitId(pVisits[0]?.id || 0);
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedPatientVisits.length > 0 && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Linked Clinical Visit</label>
                    <select
                      value={visitId}
                      onChange={(e) => setVisitId(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      {selectedPatientVisits.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.visitDate} — {v.chiefComplaint}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Follow-up Date *</label>
                  <input
                    type="date"
                    required
                    value={followupDate}
                    onChange={(e) => setFollowupDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Clinical Purpose / Reason *</label>
                  <input
                    type="text"
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Post-op suture removal & healing check"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Outreach or clinical instructions..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-xs cursor-pointer"
                  >
                    Save Recall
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
