import React, { useState, useMemo } from 'react';
import { Treatment, TreatmentCategory, Visit, Patient, Dentist, Payment } from '../types';
import { Activity, Search, CheckCircle2, Clock, Plus, X, UserPlus } from 'lucide-react';

interface TreatmentsViewProps {
  treatments: Treatment[];
  visits: Visit[];
  patients: Patient[];
  dentists?: Dentist[];
  payments?: Payment[];
  todayDateStr?: string;
  onSelectPatient?: (patient: Patient) => void;
  onAddTreatment?: (
    treatment: Omit<Treatment, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => void;
  onCompleteTreatmentPayment?: (
    treatmentId: number,
    paymentMethod: 'UPI' | 'Card' | 'Cash' | 'Bank Transfer'
  ) => void;
  onOpenAddPatient?: () => void;
}

export const TreatmentsView: React.FC<TreatmentsViewProps> = ({
  treatments,
  visits,
  patients,
  dentists = [],
  payments = [],
  todayDateStr = '2026-09-11',
  onSelectPatient,
  onAddTreatment,
  onCompleteTreatmentPayment,
  onOpenAddPatient,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [settlingTreatmentId, setSettlingTreatmentId] = useState<number | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'UPI' | 'Card' | 'Cash' | 'Bank Transfer'>('UPI');

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [patientId, setPatientId] = useState<number>(patients[0]?.id || 0);
  const [visitId, setVisitId] = useState<number>(0);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TreatmentCategory>('Filling');
  const [cost, setCost] = useState('');
  const [status, setStatus] = useState<'In Progress' | 'Completed' | 'Pending'>('Completed');
  const [treatmentDate, setTreatmentDate] = useState(todayDateStr);
  const [description, setDescription] = useState('');

  const categories = ['all', 'Root Canal', 'Cleaning', 'Extraction', 'Orthodontic', 'Crown', 'Filling', 'Other'];

  const openModal = () => {
    const firstPid = patients[0]?.id || 0;
    const pVisits = visits.filter((v) => v.patientId === firstPid);
    setPatientId(firstPid);
    setVisitId(pVisits[0]?.id || 0);
    setName('');
    setCategory('Filling');
    setCost('');
    setStatus('Completed');
    setTreatmentDate(todayDateStr);
    setDescription('');
    setShowAddModal(true);
  };

  const selectedPatientVisits = useMemo(() => {
    return visits.filter((v) => v.patientId === patientId);
  }, [visits, patientId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddTreatment || !patientId || !name.trim()) return;
    onAddTreatment(
      {
        visitId,
        name: name.trim(),
        category,
        description: description.trim() || `${name.trim()} procedure logged.`,
        cost: parseFloat(cost) || 0,
        status,
        treatmentDate: treatmentDate || todayDateStr,
      },
      {
        patientId,
        dentistId: dentists[0]?.id || 1,
      }
    );
    setShowAddModal(false);
  };

  const filtered = treatments.filter((t) => {
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center">
            <Activity className="w-5 h-5 text-sky-600 mr-2" />
            <span>Clinical Treatments & Procedures Registry</span>
          </h2>
          <p className="text-xs text-slate-400">
            Recorded dental interventions, procedure pricing, and completion status
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search procedures..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          {onAddTreatment && (
            <button
              type="button"
              onClick={openModal}
              className="bg-sky-600 hover:bg-sky-700 text-white rounded-full px-4 py-2 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Treatment</span>
            </button>
          )}
        </div>
      </div>

      {/* Category filter pills */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-sky-600 text-white shadow-2xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat === 'all' ? 'All Procedures' : cat}
          </button>
        ))}
      </div>

      {/* Procedures Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((t) => {
            const visit = visits.find((v) => v.id === t.visitId);
            const patient = visit ? patients.find((p) => p.id === visit.patientId) : undefined;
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
                className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{t.name}</h3>
                    <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                      <span>{t.treatmentDate}</span>
                      {patient && (
                        <button
                          onClick={() => onSelectPatient && onSelectPatient(patient)}
                          className="text-sky-600 font-semibold hover:underline cursor-pointer"
                        >
                          • {patient.firstName} {patient.lastName} ({patient.code})
                        </button>
                      )}
                    </div>
                  </div>
                  <span className="text-base font-black text-slate-900 tabular-nums shrink-0">
                    ₹{t.cost.toLocaleString()}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{t.description}</p>

                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-sky-50 text-sky-700 border border-sky-200 text-[10px]">
                    {t.category}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {t.status === 'Completed' && isPaid ? (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Completed • Paid ({paidMethod || 'Paid'})</span>
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                          t.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : t.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-sky-50 text-blue-700 border border-sky-200'
                        }`}
                      >
                        {t.status === 'Completed' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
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
                  <div className="pt-3 border-t border-slate-100 space-y-2.5 animate-in fade-in duration-150">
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
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {(['UPI', 'Card', 'Cash', 'Bank Transfer'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setSelectedPaymentMethod(method)}
                          className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                            selectedPaymentMethod === method
                              ? 'bg-slate-900 text-white shadow-2xs'
                              : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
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
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2.5">
          <p className="text-xs font-semibold text-slate-600">
            {treatments.length === 0
              ? 'No dental treatments or procedures recorded yet.'
              : 'No procedures match the current filter.'}
          </p>
          {onAddTreatment && (
            <button
              type="button"
              onClick={openModal}
              className="px-4 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Treatment</span>
            </button>
          )}
        </div>
      )}

      {/* Add Treatment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setShowAddModal(false)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Add Treatment Procedure</h3>
                <p className="text-xs text-slate-400">Record a dental intervention and fee</p>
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
                <p className="text-slate-400">A treatment record must be linked to a patient profile.</p>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Procedure Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Composite Restoration #46"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Treatment Date</label>
                    <input
                      type="date"
                      value={treatmentDate}
                      onChange={(e) => setTreatmentDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as TreatmentCategory)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      {(['Root Canal', 'Cleaning', 'Extraction', 'Orthodontic', 'Crown', 'Filling', 'Other'] as TreatmentCategory[]).map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Cost (₹) *</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                      placeholder="2500"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as 'In Progress' | 'Completed' | 'Pending')}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="Completed">Completed</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Clinical Notes</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Procedure summary and clinical observations..."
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
                    Save Treatment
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
