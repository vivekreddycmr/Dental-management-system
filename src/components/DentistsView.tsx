import React, { useState } from 'react';
import { Dentist, Appointment } from '../types';
import { Phone, Mail, Clock, Stethoscope, Plus, X, UserPlus, Trash2 } from 'lucide-react';

interface DentistsViewProps {
  dentists: Dentist[];
  appointments: Appointment[];
  onSelectDentist?: (dentist: Dentist) => void;
  onAddDoctor?: (doctor: Omit<Dentist, 'id'>) => void;
  onDeleteDentist?: (dentistId: number) => void;
}

export const DentistsView: React.FC<DentistsViewProps> = ({
  dentists,
  appointments,
  onSelectDentist,
  onAddDoctor,
  onDeleteDentist,
}) => {
  const todayDateStr = '2026-09-11';
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('General Dentistry');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [workingHoursStart, setWorkingHoursStart] = useState('09:00 AM');
  const [workingHoursEnd, setWorkingHoursEnd] = useState('05:00 PM');

  const openModal = () => {
    setName('');
    setSpecialization('General Dentistry');
    setPhone('');
    setEmail('');
    setWorkingHoursStart('09:00 AM');
    setWorkingHoursEnd('05:00 PM');
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddDoctor || !name.trim() || !specialization.trim() || !phone.trim()) return;
    const formattedName = name.trim().startsWith('Dr.') ? name.trim() : `Dr. ${name.trim()}`;
    onAddDoctor({
      name: formattedName,
      specialization: specialization.trim(),
      phone: phone.trim(),
      email: email.trim() || `${formattedName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@dentalclinic.com`,
      workingHoursStart: workingHoursStart.trim() || '09:00 AM',
      workingHoursEnd: workingHoursEnd.trim() || '05:00 PM',
      status: 'active',
    });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center">
            <Stethoscope className="w-5 h-5 text-sky-600 mr-2" />
            <span>Clinical Specialists & Attending Dentists</span>
          </h2>
          <p className="text-xs text-slate-400">
            Active medical practitioners, operatory hours, and daily chairside assignments
          </p>
        </div>

        {onAddDoctor && (
          <button
            type="button"
            onClick={openModal}
            className="bg-sky-600 hover:bg-sky-700 text-white rounded-full px-4 py-2 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Doctor</span>
          </button>
        )}
      </div>

      {dentists.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {dentists.map((dentist) => {
            const todayAppointments = appointments.filter(
              (a) => a.dentistId === dentist.id && a.date === todayDateStr
            );
            const totalAppointments = appointments.filter((a) => a.dentistId === dentist.id);

            const isConfirmingDelete = confirmDeleteId === dentist.id;

            return (
              <div
                key={dentist.id}
                onClick={() => {
                  if (!isConfirmingDelete && onSelectDentist) onSelectDentist(dentist);
                }}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:border-sky-300 transition-all cursor-pointer flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="h-12 w-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-base shadow-2xs shrink-0">
                        {dentist.name
                          .replace('Dr. ', '')
                          .split(' ')
                          .filter(Boolean)
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 truncate">{dentist.name}</h3>
                        <p className="text-xs text-sky-600 font-semibold truncate">{dentist.specialization}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Active
                      </span>
                      {onDeleteDentist && !isConfirmingDelete && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(dentist.id);
                          }}
                          className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                          aria-label={`Delete ${dentist.name}`}
                          title={`Delete ${dentist.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isConfirmingDelete && onDeleteDentist && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-rose-50 border border-rose-200 animate-in fade-in duration-150"
                    >
                      <span className="text-[11px] font-bold text-rose-700">Confirm Delete?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteDentist(dentist.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 rounded-full bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {dentist.workingHoursStart} – {dentist.workingHoursEnd}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{dentist.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{dentist.email}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <span className="text-[10px] text-slate-400 block font-semibold">Today's Chair Bookings</span>
                    <strong className="text-sm font-black text-slate-900">{todayAppointments.length} Patients</strong>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <span className="text-[10px] text-slate-400 block font-semibold">Total Encounters</span>
                    <strong className="text-sm font-black text-slate-900">{totalAppointments.length} Records</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-700">No doctors configured yet</p>
          <p className="text-xs text-slate-400">Add a dentist to assign appointments and clinical visits.</p>
          {onAddDoctor && (
            <button
              type="button"
              onClick={openModal}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Add Doctor</span>
            </button>
          )}
        </div>
      )}

      {/* Add Doctor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setShowAddModal(false)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="h-9 w-9 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add Attending Doctor</h3>
                  <p className="text-xs text-slate-400">Register a new dental specialist</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-slate-700">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Doctor Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Rohan Kulkarni"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Specialization *</label>
                <input
                  type="text"
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Prosthodontics & Implantology"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@dentalclinic.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Shift Start</label>
                  <input
                    type="text"
                    value={workingHoursStart}
                    onChange={(e) => setWorkingHoursStart(e.target.value)}
                    placeholder="09:00 AM"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Shift End</label>
                  <input
                    type="text"
                    value={workingHoursEnd}
                    onChange={(e) => setWorkingHoursEnd(e.target.value)}
                    placeholder="05:00 PM"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/30 focus:outline-hidden"
                  />
                </div>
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
                  Save Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
