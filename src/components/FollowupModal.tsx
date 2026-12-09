import React, { useState } from 'react';
import { Followup, Patient, Visit, FollowupStatus } from '../types';
import { X, Calendar, Clock, AlertTriangle, CheckCircle2, User, FileText } from 'lucide-react';

interface FollowupModalProps {
  followup: Followup | null;
  patient?: Patient;
  visit?: Visit;
  onClose: () => void;
  onUpdateFollowup: (followupId: number, status: FollowupStatus, notes: string, newDate?: string) => void;
  onViewPatient?: (patient: Patient) => void;
}

export const FollowupModal: React.FC<FollowupModalProps> = ({
  followup,
  patient,
  visit,
  onClose,
  onUpdateFollowup,
  onViewPatient,
}) => {
  if (!followup) return null;

  const [status, setStatus] = useState<FollowupStatus>(followup.status);
  const [notes, setNotes] = useState(followup.notes || '');
  const [followupDate, setFollowupDate] = useState(followup.followupDate);

  // Calculate days overdue or due relative to 2026-09-11
  const todayMs = new Date('2026-09-11').getTime();
  const targetMs = new Date(followup.followupDate).getTime();
  const diffDays = Math.round((todayMs - targetMs) / (1000 * 3600 * 24));
  const isOverdue = diffDays > 0;
  const isToday = diffDays === 0;

  const handleSave = () => {
    onUpdateFollowup(followup.id, status, notes, followupDate);
    onClose();
  };

  const handleMarkCompleted = () => {
    onUpdateFollowup(followup.id, 'Completed', notes + ' (Completed on 2026-09-11)');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full flex flex-col border border-slate-200/80 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white rounded-t-3xl">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-900">Recall Alert #{followup.id}</h3>
              {isOverdue && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center">
                  <AlertTriangle className="w-3 h-3 mr-1 text-rose-600" />
                  {diffDays}d Overdue
                </span>
              )}
              {isToday && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  Due Today
                </span>
              )}
              {!isOverdue && !isToday && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                  In {Math.abs(diffDays)} days
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Scheduled Target: {followup.followupDate}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs text-slate-700">
          {/* Patient Details Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-2xl bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-sm shadow-2xs">
                {patient ? `${patient.firstName[0]}${patient.lastName[0]}` : 'PT'}
              </div>
              <div>
                <p className="font-bold text-slate-900 text-xs">
                  {patient ? `${patient.firstName} ${patient.lastName}` : 'Patient #' + followup.patientId}
                </p>
                <p className="text-[11px] text-slate-400">
                  {patient?.code} • {patient?.phone}
                </p>
              </div>
            </div>
            {patient && onViewPatient && (
              <button
                onClick={() => onViewPatient(patient)}
                className="text-xs font-bold text-sky-600 hover:underline cursor-pointer"
              >
                View Profile
              </button>
            )}
          </div>

          {/* Clinical Context */}
          <div className="space-y-2 text-xs">
            <div className="pt-1">
              <span className="text-slate-400 block mb-1">Clinical Reason for Recall:</span>
              <p className="bg-slate-50 p-2.5 rounded-xl font-bold text-slate-800 border border-slate-100">
                {followup.reason}
              </p>
            </div>
            {visit && (
              <div className="pt-1">
                <span className="text-slate-400 block mb-1">Originating Visit Diagnosis & Treatment:</span>
                <p className="bg-slate-50 p-2.5 rounded-xl text-slate-700 border border-slate-100">
                  {visit.diagnosisNotes} — {visit.treatmentSummary}
                </p>
              </div>
            )}
          </div>

          {/* Target Followup Date Reschedule */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Recall Target Date
            </label>
            <input
              type="date"
              value={followupDate}
              onChange={(e) => setFollowupDate(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-400 focus:outline-hidden"
            />
          </div>

          {/* Update Status */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Update Outreach Status
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['Pending', 'Contacted', 'Completed', 'Cancelled'] as FollowupStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`px-2 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    status === st
                      ? 'bg-sky-600 text-white border-sky-600 font-bold shadow-2xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Staff Log */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Outreach Logs & Reception Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Called patient; confirmed attending appointment tomorrow..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-400 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white rounded-b-3xl flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <div className="flex space-x-2">
            {followup.status !== 'Completed' && (
              <button
                onClick={handleMarkCompleted}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
              >
                Mark Done
              </button>
            )}
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
