import React, { useState, useMemo } from 'react';
import { Prescription, Visit, Patient, Dentist } from '../types';
import { Pill, Search, Plus, X, UserPlus } from 'lucide-react';

interface PrescriptionsViewProps {
  prescriptions: Prescription[];
  visits: Visit[];
  patients: Patient[];
  dentists?: Dentist[];
  onSelectPatient?: (patient: Patient) => void;
  onAddPrescription?: (
    prescription: Omit<Prescription, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => void;
  onOpenAddPatient?: () => void;
}

export const PrescriptionsView: React.FC<PrescriptionsViewProps> = ({
  prescriptions,
  visits,
  patients,
  dentists = [],
  onSelectPatient,
  onAddPrescription,
  onOpenAddPatient,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Add Prescription Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [patientId, setPatientId] = useState<number>(patients[0]?.id || 0);
  const [visitId, setVisitId] = useState<number>(0);
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [duration, setDuration] = useState('');
  const [instructions, setInstructions] = useState('');

  const openModal = () => {
    const firstPid = patients[0]?.id || 0;
    const pVisits = visits.filter((v) => v.patientId === firstPid);
    setPatientId(firstPid);
    setVisitId(pVisits[0]?.id || 0);
    setMedicineName('');
    setDosage('');
    setFrequency('');
    setDuration('');
    setInstructions('');
    setShowAddModal(true);
  };

  const selectedPatientVisits = useMemo(() => {
    return visits.filter((v) => v.patientId === patientId);
  }, [visits, patientId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddPrescription || !patientId || !medicineName.trim()) return;
    onAddPrescription(
      {
        visitId,
        medicineName: medicineName.trim(),
        dosage: dosage.trim() || 'As directed',
        frequency: frequency.trim() || 'Once daily',
        duration: duration.trim() || '5 days',
        instructions: instructions.trim() || 'Take after meals.',
      },
      {
        patientId,
        dentistId: dentists[0]?.id || 1,
      }
    );
    setShowAddModal(false);
  };

  const filtered = prescriptions.filter((rx) => {
    return (
      rx.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rx.dosage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rx.instructions.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center">
            <Pill className="w-5 h-5 text-purple-600 mr-2" />
            <span>Prescription & Dental Medication Registry</span>
          </h2>
          <p className="text-xs text-slate-400">
            Dispensed oral antibiotics, analgesics, antiseptic mouthwashes, and dosages
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search medications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          {onAddPrescription && (
            <button
              type="button"
              onClick={openModal}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-full px-4 py-2 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Prescription</span>
            </button>
          )}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((rx) => {
            const visit = visits.find((v) => v.id === rx.visitId);
            const patient = visit ? patients.find((p) => p.id === visit.patientId) : undefined;

            return (
              <div
                key={rx.id}
                className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold shadow-2xs">
                        <Pill className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{rx.medicineName}</h3>
                        <p className="text-xs text-purple-600 font-semibold">{rx.dosage}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {rx.duration}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100 text-xs text-slate-700 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Frequency:</span>
                      <span className="font-semibold text-slate-800">{rx.frequency}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Instructions:</span>
                      <span className="font-medium text-slate-700 truncate max-w-[200px]">{rx.instructions}</span>
                    </div>
                  </div>
                </div>

                {patient && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Patient:</span>
                    <button
                      onClick={() => onSelectPatient && onSelectPatient(patient)}
                      className="font-bold text-sky-600 hover:underline cursor-pointer"
                    >
                      {patient.firstName} {patient.lastName} ({patient.code})
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2.5">
          <p className="text-xs font-semibold text-slate-600">
            {prescriptions.length === 0
              ? 'No prescriptions recorded yet.'
              : 'No medications match your search query.'}
          </p>
          {onAddPrescription && (
            <button
              type="button"
              onClick={openModal}
              className="px-4 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Prescription</span>
            </button>
          )}
        </div>
      )}

      {/* Add Prescription Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setShowAddModal(false)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Prescribe Medication</h3>
                <p className="text-xs text-slate-400">Add a prescription to a patient record</p>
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
                <p className="text-slate-400">A prescription must be linked to a registered patient.</p>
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
              <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-slate-700">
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
                  <label className="block font-semibold text-slate-700 mb-1">Medication Name *</label>
                  <input
                    type="text"
                    required
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                    placeholder="e.g. Amoxicillin + Clavulanic Acid"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Dosage *</label>
                    <input
                      type="text"
                      required
                      value={dosage}
                      onChange={(e) => setDosage(e.target.value)}
                      placeholder="e.g. 625 mg"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Frequency *</label>
                    <input
                      type="text"
                      required
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                      placeholder="e.g. Twice daily"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Duration *</label>
                    <input
                      type="text"
                      required
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="e.g. 5 days"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Patient Instructions</label>
                  <textarea
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="e.g. Take after meals. Complete full course."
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
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-xs cursor-pointer"
                  >
                    Save Prescription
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
