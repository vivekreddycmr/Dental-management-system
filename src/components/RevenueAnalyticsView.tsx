import React, { useState, useMemo } from 'react';
import {
  Payment,
  Treatment,
  Visit,
  Dentist,
  Patient,
  TreatmentCategory,
  PaymentMethod,
  PaymentStatus,
} from '../types';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  CreditCard,
  Activity,
  Plus,
  X,
  UserPlus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface RevenueAnalyticsViewProps {
  payments: Payment[];
  treatments: Treatment[];
  visits: Visit[];
  dentists: Dentist[];
  patients: Patient[];
  todayDateStr?: string;
  onBack: () => void;
  onAddPayment?: (
    payment: Omit<Payment, 'id'>,
    fallbackPatientInfo?: { patientId: number; dentistId: number }
  ) => void;
  onOpenAddPatient?: () => void;
}

export const RevenueAnalyticsView: React.FC<RevenueAnalyticsViewProps> = ({
  payments,
  treatments,
  visits,
  dentists,
  patients,
  todayDateStr = '2026-09-11',
  onBack,
  onAddPayment,
  onOpenAddPatient,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedDentistId, setSelectedDentistId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Record Payment Modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payPatientId, setPayPatientId] = useState<number>(patients[0]?.id || 0);
  const [payDentistId, setPayDentistId] = useState<number>(dentists[0]?.id || 1);
  const [payVisitId, setPayVisitId] = useState<number>(0);
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [payStatus, setPayStatus] = useState<PaymentStatus>('Paid');
  const [payDate, setPayDate] = useState<string>(todayDateStr);

  const openPaymentModal = () => {
    const firstPatientId = patients[0]?.id || 0;
    const patientVisits = visits.filter((v) => v.patientId === firstPatientId);
    setPayPatientId(firstPatientId);
    setPayDentistId(dentists[0]?.id || 1);
    setPayVisitId(patientVisits[0]?.id || 0);
    setPayAmount('');
    setPayMethod('UPI');
    setPayStatus('Paid');
    setPayDate(todayDateStr);
    setShowPaymentModal(true);
  };

  const selectedPatientVisits = useMemo(() => {
    return visits.filter((v) => v.patientId === payPatientId);
  }, [visits, payPatientId]);

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddPayment || !payPatientId) return;
    const numericAmount = parseFloat(payAmount);
    if (isNaN(numericAmount) || numericAmount <= 0) return;

    onAddPayment(
      {
        patientId: payPatientId,
        visitId: payVisitId,
        amount: numericAmount,
        method: payMethod,
        status: payStatus,
        paymentDate: `${payDate || todayDateStr} 10:00 AM`,
      },
      {
        patientId: payPatientId,
        dentistId: payDentistId || dentists[0]?.id || 1,
      }
    );
    setShowPaymentModal(false);
  };

  const visitMap = useMemo(() => {
    const map = new Map<number, { dentistId: number; patientId: number; visitDate: string }>();
    visits.forEach((v) => {
      map.set(v.id, { dentistId: v.dentistId, patientId: v.patientId, visitDate: v.visitDate });
    });
    return map;
  }, [visits]);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      if (selectedMonth !== 'all') {
        const paymentMonth = payment.paymentDate.slice(0, 7);
        if (paymentMonth !== selectedMonth) return false;
      }

      if (selectedStatus !== 'all' && payment.status !== selectedStatus) {
        return false;
      }

      const visit = visitMap.get(payment.visitId);
      if (selectedDentistId !== 'all' && visit && visit.dentistId !== Number(selectedDentistId)) {
        return false;
      }

      if (selectedCategory !== 'all') {
        const matchingTreatments = treatments.filter(
          (t) => t.visitId === payment.visitId && t.category === selectedCategory
        );
        if (matchingTreatments.length === 0) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const patient = patients.find((p) => p.id === payment.patientId);
        const patientName = patient ? `${patient.firstName} ${patient.lastName}`.toLowerCase() : '';
        const method = payment.method.toLowerCase();
        const status = payment.status.toLowerCase();
        if (!patientName.includes(q) && !method.includes(q) && !status.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [
    payments,
    selectedMonth,
    selectedStatus,
    selectedDentistId,
    selectedCategory,
    searchQuery,
    visitMap,
    treatments,
    patients,
  ]);

  const totalRevenue = useMemo(() => {
    return filteredPayments
      .filter((p) => p.status === 'Paid')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [filteredPayments]);

  const pendingRevenue = useMemo(() => {
    return filteredPayments
      .filter((p) => p.status === 'Pending')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [filteredPayments]);

  const cancelledRevenue = useMemo(() => {
    return filteredPayments
      .filter((p) => p.status === 'Cancelled' || p.status === 'Refunded')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [filteredPayments]);

  const completedTreatmentsCount = useMemo(() => {
    if (selectedMonth === 'all') {
      return treatments.filter((t) => t.status === 'Completed').length;
    }
    return treatments.filter((t) => t.status === 'Completed' && t.treatmentDate.startsWith(selectedMonth)).length;
  }, [treatments, selectedMonth]);

  const avgRevenuePerTreatment =
    completedTreatmentsCount > 0 ? Math.round(totalRevenue / completedTreatmentsCount) : 0;

  // Real comparison with previous month (no hardcoded fallback)
  const prevMonthRevenue = useMemo(() => {
    if (selectedMonth === '2026-08') {
      return payments
        .filter((p) => p.paymentDate.startsWith('2026-07') && p.status === 'Paid')
        .reduce((sum, p) => sum + p.amount, 0);
    }
    if (selectedMonth === '2026-09') {
      return payments
        .filter((p) => p.paymentDate.startsWith('2026-08') && p.status === 'Paid')
        .reduce((sum, p) => sum + p.amount, 0);
    }
    if (selectedMonth === '2026-07') {
      return payments
        .filter((p) => p.paymentDate.startsWith('2026-06') && p.status === 'Paid')
        .reduce((sum, p) => sum + p.amount, 0);
    }
    return 0;
  }, [payments, selectedMonth]);

  const percentChange =
    prevMonthRevenue > 0
      ? (((totalRevenue - prevMonthRevenue) / prevMonthRevenue) * 100).toFixed(1)
      : '0.0';

  // Category revenue breakdown
  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    treatments.forEach((t) => {
      if (t.status === 'Completed') {
        if (selectedMonth === 'all' || t.treatmentDate.startsWith(selectedMonth)) {
          map.set(t.category, (map.get(t.category) || 0) + t.cost);
        }
      }
    });

    const categories: TreatmentCategory[] = [
      'Crown',
      'Root Canal',
      'Other',
      'Cleaning',
      'Orthodontic',
      'Filling',
      'Extraction',
    ];
    return categories
      .map((cat) => ({
        category: cat,
        revenue: map.get(cat) || 0,
      }))
      .filter((d) => d.revenue > 0);
  }, [treatments, selectedMonth]);

  // Dentist revenue breakdown
  const dentistData = useMemo(() => {
    return dentists.map((d) => {
      const dentistVisits = visits.filter((v) => v.dentistId === d.id);
      const visitIds = new Set(dentistVisits.map((v) => v.id));
      const dentistRevenue = payments
        .filter(
          (p) =>
            visitIds.has(p.visitId) &&
            p.status === 'Paid' &&
            (selectedMonth === 'all' || p.paymentDate.startsWith(selectedMonth))
        )
        .reduce((sum, p) => sum + p.amount, 0);

      return {
        name: d.name.split(' ')[1] || d.name,
        fullName: d.name,
        revenue: dentistRevenue,
      };
    });
  }, [dentists, visits, payments, selectedMonth]);

  // Dynamic revenue trend computed solely from real Paid payments
  const trendData = useMemo(() => {
    const paid = filteredPayments.filter((p) => p.status === 'Paid');
    if (paid.length === 0) return [];

    if (selectedMonth !== 'all') {
      const weeks = [
        { period: 'Week 1 (1-7)', revenue: 0 },
        { period: 'Week 2 (8-14)', revenue: 0 },
        { period: 'Week 3 (15-21)', revenue: 0 },
        { period: 'Week 4 (22-28)', revenue: 0 },
        { period: 'Week 5 (29-31)', revenue: 0 },
      ];
      paid.forEach((p) => {
        const dayPart = parseInt(p.paymentDate.slice(8, 10), 10);
        if (isNaN(dayPart) || dayPart <= 7) weeks[0].revenue += p.amount;
        else if (dayPart <= 14) weeks[1].revenue += p.amount;
        else if (dayPart <= 21) weeks[2].revenue += p.amount;
        else if (dayPart <= 28) weeks[3].revenue += p.amount;
        else weeks[4].revenue += p.amount;
      });
      return weeks;
    }

    const monthMap = new Map<string, number>();
    paid.forEach((p) => {
      const ym = p.paymentDate.slice(0, 7);
      monthMap.set(ym, (monthMap.get(ym) || 0) + p.amount);
    });
    return Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([ym, revenue]) => ({
        period: ym,
        revenue,
      }));
  }, [filteredPayments, selectedMonth]);

  // Payment Status Distribution data
  const paymentStatusData = [
    { name: 'Paid', value: totalRevenue, color: '#10B981' },
    { name: 'Pending', value: pendingRevenue, color: '#F59E0B' },
    { name: 'Cancelled', value: cancelledRevenue, color: '#EF4444' },
  ].filter((d) => d.value > 0);

  const settledPercent =
    totalRevenue + pendingRevenue > 0
      ? Math.round((totalRevenue / (totalRevenue + pendingRevenue)) * 100)
      : 0;

  const monthLabels: Record<string, string> = {
    '2026-09': 'September 2026',
    '2026-08': 'August 2026',
    '2026-07': 'July 2026',
    all: 'All Time',
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* View Header with Navigation & Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors flex items-center text-xs font-semibold cursor-pointer"
            title="Return to Clinic Overview"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to Overview
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center">
              <DollarSign className="w-5 h-5 text-emerald-600 mr-2" />
              Revenue & Financial Analytics
            </h2>
            <p className="text-xs text-slate-500">
              Monthly audit, treatment revenue distribution, and settlement breakdowns
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          {/* Month Selector Pill Bar */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-medium">
            {['all', '2026-09', '2026-08', '2026-07'].map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMonth(m)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  selectedMonth === m
                    ? 'bg-white text-blue-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {monthLabels[m]}
              </button>
            ))}
          </div>

          {onAddPayment && (
            <button
              type="button"
              onClick={openPaymentModal}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-4 py-2 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Payment</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Revenue ({monthLabels[selectedMonth]})
            </span>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">₹{totalRevenue.toLocaleString()}</div>
            <div className="flex items-center mt-1.5 text-xs">
              {selectedMonth === 'all' ? (
                <span className="text-slate-400">
                  {filteredPayments.filter((p) => p.status === 'Paid').length} settled payment(s)
                </span>
              ) : (
                <>
                  {Number(percentChange) >= 0 ? (
                    <span className="text-emerald-600 font-bold flex items-center mr-1.5">
                      <TrendingUp className="w-3.5 h-3.5 mr-0.5" />+{percentChange}%
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold flex items-center mr-1.5">
                      <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
                      {percentChange}%
                    </span>
                  )}
                  <span className="text-slate-400">vs prev month (₹{prevMonthRevenue.toLocaleString()})</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Completed Treatments
            </span>
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">{completedTreatmentsCount}</div>
            <p className="text-xs text-slate-400 mt-1.5">Procedures finalized & billed</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Avg / Treatment
            </span>
            <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">
              ₹{avgRevenuePerTreatment.toLocaleString()}
            </div>
            <p className="text-xs text-slate-400 mt-1.5">Average ticket per procedure</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Outstanding / Pending
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-amber-600">₹{pendingRevenue.toLocaleString()}</div>
            <p className="text-xs text-slate-400 mt-1.5">
              {filteredPayments.filter((p) => p.status === 'Pending').length} invoices awaiting clearance
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Charts Section: Revenue Trend & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Revenue Progression Trend</h3>
              <p className="text-xs text-slate-500">
                {selectedMonth === 'all' ? 'Monthly settled revenue timeline' : 'Weekly revenue collection timeline'}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg">
              {monthLabels[selectedMonth]}
            </span>
          </div>

          {trendData.length === 0 ? (
            <div className="h-64 w-full rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-6 space-y-2.5">
              <p className="text-xs font-bold text-slate-600">No settled revenue recorded yet</p>
              <p className="text-[11px] text-slate-400 max-w-sm">
                Record a payment or mark an appointment as Completed to track real-time clinic earnings.
              </p>
              {onAddPayment && patients.length > 0 && (
                <button
                  type="button"
                  onClick={openPaymentModal}
                  className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Record Payment</span>
                </button>
              )}
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="period" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#64748B"
                    fontSize={11}
                    tickFormatter={(val) => (val >= 1000 ? `₹${val / 1000}k` : `₹${val}`)}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, 'Revenue']}
                    contentStyle={{ backgroundColor: '#1E293B', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Bar dataKey="revenue" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Payment Status Distribution Donut Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-slate-900">Payment Status Distribution</h3>
              <span className="text-[10px] uppercase font-bold text-slate-400">Ledger Health</span>
            </div>
            <p className="text-xs text-slate-500 mb-2">Settled vs outstanding invoices</p>

            <div className="h-44 w-full relative flex items-center justify-center">
              {paymentStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={68}
                      paddingAngle={4}
                      dataKey="value"
                      onClick={(entry) => {
                        if (entry && entry.name) {
                          setSelectedStatus(selectedStatus === entry.name ? 'all' : entry.name);
                        }
                      }}
                      cursor="pointer"
                    >
                      {paymentStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, 'Amount']}
                      contentStyle={{ backgroundColor: '#1E293B', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-32 w-32 rounded-full border-8 border-slate-100 flex items-center justify-center" />
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Settled</span>
                <span className="text-sm font-black text-slate-900">{settledPercent}%</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-100 text-center">
              <button
                onClick={() => setSelectedStatus(selectedStatus === 'Paid' ? 'all' : 'Paid')}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                  selectedStatus === 'Paid'
                    ? 'border-emerald-500 bg-emerald-50 font-bold'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span className="text-[10px] text-emerald-600 block">Paid</span>
                <span className="text-xs font-bold text-slate-900">₹{(totalRevenue / 1000).toFixed(1)}k</span>
              </button>

              <button
                onClick={() => setSelectedStatus(selectedStatus === 'Pending' ? 'all' : 'Pending')}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                  selectedStatus === 'Pending'
                    ? 'border-amber-500 bg-amber-50 font-bold'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span className="text-[10px] text-amber-600 block">Pending</span>
                <span className="text-xs font-bold text-slate-900">₹{(pendingRevenue / 1000).toFixed(1)}k</span>
              </button>

              <button
                onClick={() => setSelectedStatus(selectedStatus === 'Cancelled' ? 'all' : 'Cancelled')}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                  selectedStatus === 'Cancelled'
                    ? 'border-rose-500 bg-rose-50 font-bold'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span className="text-[10px] text-rose-600 block">Cancelled</span>
                <span className="text-xs font-bold text-slate-900">₹{(cancelledRevenue / 1000).toFixed(1)}k</span>
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 text-center italic">
            Click status pills to filter transactions
          </p>
        </div>
      </div>

      {/* Attending Dentists Performance Row */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Revenue by Attending Dentist</h3>
            <p className="text-xs text-slate-500">Doctor-wise clinical contribution for {monthLabels[selectedMonth]}</p>
          </div>
          {selectedDentistId !== 'all' && (
            <button
              onClick={() => setSelectedDentistId('all')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 underline self-start sm:self-auto cursor-pointer"
            >
              Reset Doctor Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {dentistData.map((d) => {
            const pct = totalRevenue > 0 ? Math.round((d.revenue / totalRevenue) * 100) : 0;
            const dentistObj = dentists.find((doc) => doc.name === d.fullName);
            const isSelected = selectedDentistId !== 'all' && dentistObj && Number(selectedDentistId) === dentistObj.id;

            return (
              <div
                key={d.fullName}
                onClick={() => {
                  if (dentistObj) {
                    setSelectedDentistId(isSelected ? 'all' : String(dentistObj.id));
                  }
                }}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/60 shadow-xs ring-2 ring-blue-400'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-white'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{d.fullName}</h4>
                    <span className="text-[10px] text-slate-400">
                      {dentists.find((doc) => doc.name === d.fullName)?.specialization}
                    </span>
                  </div>
                  <span className="text-sm font-black text-slate-900">₹{d.revenue.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-1.5">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Clinical share</span>
                  <strong className="text-blue-700">{pct}%</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Revenue by Treatment Category Section */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Revenue by Treatment Category</h3>
            <p className="text-xs text-slate-500">Click any procedure category pill to filter the transactions</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {['Crown', 'Root Canal', 'Other', 'Cleaning', 'Orthodontic', 'Filling', 'Extraction'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(selectedCategory === cat ? 'all' : cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {categoryData.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {categoryData.map((item) => (
              <div
                key={item.category}
                onClick={() => setSelectedCategory(selectedCategory === item.category ? 'all' : item.category)}
                className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                  selectedCategory === item.category
                    ? 'border-blue-500 bg-blue-50 shadow-xs ring-2 ring-blue-400'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300'
                }`}
              >
                <span className="text-[11px] font-bold text-slate-500 block truncate">{item.category}</span>
                <span className="text-base font-black text-slate-900 mt-1 block">
                  ₹{item.revenue.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-400 bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
            No completed treatment category revenue recorded yet.
          </div>
        )}
      </div>

      {/* Interactive Filters & Detailed Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-slate-50/60">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Financial Transactions & Payments Ledger</h3>
            <p className="text-xs text-slate-500">
              Showing {filteredPayments.length} of {payments.length} transactions based on current filters
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={selectedDentistId}
              onChange={(e) => setSelectedDentistId(e.target.value)}
              className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Doctors</option>
              {dentists.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient or payment..."
              className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Tx ID & Date</th>
                <th className="px-5 py-3">Patient</th>
                <th className="px-5 py-3">Clinical Procedure</th>
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Payment Method</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.length > 0 ? (
                filteredPayments.map((p) => {
                  const patient = patients.find((pat) => pat.id === p.patientId);
                  const visit = visits.find((v) => v.id === p.visitId);
                  const dentist = visit ? dentists.find((d) => d.id === visit.dentistId) : null;
                  const treatment = treatments.find((t) =>
                    p.treatmentId ? t.id === p.treatmentId : t.visitId === p.visitId
                  );

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="font-bold text-slate-900 block">
                          #PAY-{p.id.toString().padStart(4, '0')}
                        </span>
                        <span className="text-[11px] text-slate-400">{p.paymentDate}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-900 block">
                          {patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${p.patientId}`}
                        </span>
                        <span className="text-[11px] text-slate-400">{patient?.code}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-medium text-slate-800 block">
                          {treatment ? treatment.name : 'Dental Procedure'}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-blue-600">
                          {treatment?.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-700">
                        {dentist ? dentist.name : 'Attending Dentist'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px]">
                          {p.method}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-black text-slate-900 text-sm">
                        ₹{p.amount.toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            p.status === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.status === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-400 italic">
                    No payment records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="fixed inset-0 cursor-pointer" onClick={() => setShowPaymentModal(false)} />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Record Payment</h3>
                <p className="text-xs text-slate-400">Log a patient billing settlement or pending invoice</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {patients.length === 0 ? (
              <div className="p-6 text-center space-y-3 text-xs">
                <p className="font-bold text-slate-700">Register a patient first</p>
                <p className="text-slate-400">
                  A payment record must be linked to a registered patient.
                </p>
                {onOpenAddPatient && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentModal(false);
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
              <form onSubmit={handleSavePayment} className="p-6 space-y-4 text-xs text-slate-700">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Patient *</label>
                  <select
                    required
                    value={payPatientId}
                    onChange={(e) => {
                      const nextPid = Number(e.target.value);
                      setPayPatientId(nextPid);
                      const pVisits = visits.filter((v) => v.patientId === nextPid);
                      setPayVisitId(pVisits[0]?.id || 0);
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

                {selectedPatientVisits.length > 0 ? (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Linked Visit</label>
                    <select
                      value={payVisitId}
                      onChange={(e) => setPayVisitId(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      {selectedPatientVisits.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.visitDate} — {v.chiefComplaint}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Attending Dentist</label>
                    <select
                      value={payDentistId}
                      onChange={(e) => setPayDentistId(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      {dentists.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Amount (₹) *</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      placeholder="2500"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Date *</label>
                    <input
                      type="date"
                      required
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                    <select
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="UPI">UPI</option>
                      <option value="Card">Card</option>
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Net Banking">Net Banking</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Status</label>
                    <select
                      value={payStatus}
                      onChange={(e) => setPayStatus(e.target.value as PaymentStatus)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs cursor-pointer"
                  >
                    Save Payment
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
