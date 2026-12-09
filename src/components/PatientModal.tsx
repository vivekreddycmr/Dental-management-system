import React from 'react';
import { Patient, Appointment, Visit, Treatment, Followup } from '../types';
import { X, User, Phone, Mail, MapPin, AlertTriangle, Heart, Calendar, Clock, FileText, CheckCircle2 } from 'lucide-react';

interface PatientModalProps {
  patient: Patient | null;
  onClose: () => void;
  appointments: Appointment[];
  visits: Visit[];
  treatments: Treatment[];
  followups: Followup[];
}

export const PatientModal: React.FC<PatientModalProps> = ({
  patient,
  onClose,
  appointments,
  visits,
  treatments,
  followups,
}) => {
  if (!patient) return null;

  const patientAppointments = appointments.filter((a) => a.patientId === patient.id);
  const patientVisits = visits.filter((v) => v.patientId === patient.id);
  const patientVisitIds = new Set(patientVisits.map((v) => v.id));
  const patientTreatments = treatments.filter((t) => patientVisitIds.has(t.visitId));

  // Calculate age from DOB
  const birthYear = new Date(patient.dob).getFullYear();
  const currentYear = 2026;
  const age = currentYear - birthYear;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-slate-200/80 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white rounded-t-3xl">
          <div className="flex items-center space-x-3.5">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-xs">
              {patient.firstName[0]}{patient.lastName[0]}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {patient.firstName} {patient.lastName}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
                  {patient.code}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {age} yrs • {patient.gender} • Registered {patient.registrationDate}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="px-6 py-6 overflow-y-auto space-y-6 text-xs text-slate-700">
          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-100 space-y-2.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Contact Details</h4>
              <div className="space-y-2 text-slate-700">
                <div className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold">{patient.phone}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium truncate">{patient.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium truncate">{patient.address}</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-500 pt-1 border-t border-slate-200/50">
                  <span className="font-semibold text-slate-600">Emergency:</span>
                  <span>{patient.emergencyContact}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-100 space-y-2.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Clinical Summary</h4>
              <div className="space-y-2 text-slate-700">
                <div className="flex items-center space-x-2">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  <span>Blood Group: <strong className="text-slate-900">{patient.bloodGroup}</strong></span>
                </div>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  <span>
                    Allergies:{' '}
                    <strong className={patient.allergies !== 'None' ? 'text-rose-600' : 'text-slate-700'}>
                      {patient.allergies}
                    </strong>
                  </span>
                </div>
                <div className="pt-1 text-slate-600">
                  <span className="font-semibold text-slate-700 block mb-0.5">Clinical Alert / Notes:</span>
                  <p className="bg-white p-2 rounded-xl border border-slate-200 text-xs italic">
                    {patient.medicalNotes || 'No specific medical risks noted.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Visits & Treatments History */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 flex items-center">
              <FileText className="w-3.5 h-3.5 text-sky-600 mr-1.5" />
              Clinical Encounters & Doctor Notes ({patientVisits.length} Records)
            </h4>

            {patientVisits.length > 0 ? (
              <div className="space-y-2.5">
                {patientVisits.map((visit) => (
                  <div key={visit.id} className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">{visit.visitDate}</span>
                      <span className="text-slate-400">Visit #{visit.id}</span>
                    </div>
                    <p className="text-slate-600">
                      <strong>Chief Complaint:</strong> {visit.chiefComplaint}
                    </p>
                    <p className="text-slate-600">
                      <strong>Diagnosis:</strong> {visit.diagnosisNotes}
                    </p>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-sky-800 font-medium">
                      <strong>Procedure:</strong> {visit.treatmentSummary}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 italic bg-slate-50 p-3 rounded-2xl border border-slate-200">
                No past visit records recorded yet for this patient.
              </p>
            )}
          </div>

          {/* Appointments Record */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 flex items-center">
              <Calendar className="w-3.5 h-3.5 text-emerald-600 mr-1.5" />
              Appointment History ({patientAppointments.length} Bookings)
            </h4>
            <div className="overflow-x-auto border border-slate-200/80 rounded-2xl">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-400 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Date & Time</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patientAppointments.map((appt) => (
                    <tr key={appt.id}>
                      <td className="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">
                        {appt.date} • {appt.time}
                      </td>
                      <td className="px-4 py-3 font-semibold text-sky-700">{appt.type}</td>
                      <td className="px-4 py-3 text-slate-500">{appt.reason}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                          {appt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white rounded-b-3xl flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};
