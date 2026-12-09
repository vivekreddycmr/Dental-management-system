import React, { useState } from 'react';
import { Appointment, Patient, Dentist, AppointmentStatus } from '../types';
import { X, Calendar, Clock, User, Stethoscope, CheckCircle2, XCircle, AlertCircle, FileText } from 'lucide-react';

interface AppointmentModalProps {
  appointment: Appointment | null;
  patient?: Patient;
  dentist?: Dentist;
  onClose: () => void;
  onUpdateStatus: (appointmentId: number, newStatus: AppointmentStatus, notes?: string) => void;
  onViewPatient?: (patient: Patient) => void;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  appointment,
  patient,
  dentist,
  onClose,
  onUpdateStatus,
  onViewPatient,
}) => {
  if (!appointment) return null;

  const [notes, setNotes] = useState(appointment.notes || '');
  const [selectedStatus, setSelectedStatus] = useState<AppointmentStatus>(appointment.status);

  const handleSave = () => {
    onUpdateStatus(appointment.id, selectedStatus, notes);
    onClose();
  };

  const statusColors: Record<AppointmentStatus, string> = {
    Scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
    Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Completed: 'bg-slate-100 text-slate-700 border-slate-200',
    Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    'No-show': 'bg-amber-50 text-amber-800 border-amber-300',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full flex flex-col border border-slate-200/80 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white rounded-t-3xl">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-900">Appointment #{appointment.id}</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColors[appointment.status]}`}>
                {appointment.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {appointment.date} • {appointment.time}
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
                  {patient ? `${patient.firstName} ${patient.lastName}` : 'Patient #' + appointment.patientId}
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

          {/* Clinical Procedure Info */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-400">Attending Dentist:</span>
              <span className="font-bold text-slate-900">{dentist ? dentist.name : 'Assigned Doctor'}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-400">Specialization:</span>
              <span className="font-medium text-slate-700">{dentist?.specialization}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-400">Procedure Type:</span>
              <span className="font-bold text-sky-700">{appointment.type}</span>
            </div>
            <div className="pt-1">
              <span className="text-slate-400 block mb-1">Chief Reason for Appointment:</span>
              <p className="bg-slate-50 p-2.5 rounded-xl text-slate-800 border border-slate-100 font-medium">
                {appointment.reason}
              </p>
            </div>
          </div>

          {/* Change Status Controls */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Update Chairside Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'No-show'] as AppointmentStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(status)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    selectedStatus === status
                      ? 'bg-sky-600 text-white border-sky-600 font-bold shadow-2xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Notes textarea */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Staff / Reception Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add chairside or check-in notes..."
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
