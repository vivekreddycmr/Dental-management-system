import React, { useState, useMemo } from 'react';
import { Patient, Appointment, Visit, Treatment, Followup } from '../types';
import {
  Users,
  UserPlus,
  ArrowLeft,
  Search,
  Heart,
  AlertTriangle,
  Eye,
  TrendingUp,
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

interface PatientAnalyticsViewProps {
  patients: Patient[];
  appointments: Appointment[];
  visits: Visit[];
  treatments: Treatment[];
  followups: Followup[];
  onBack: () => void;
  onSelectPatient: (patient: Patient) => void;
  onOpenAddPatient?: () => void;
}

export const PatientAnalyticsView: React.FC<PatientAnalyticsViewProps> = ({
  patients,
  appointments,
  onBack,
  onSelectPatient,
  onOpenAddPatient,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Male' | 'Female' | 'Other'>('All');
  const [bloodFilter, setBloodFilter] = useState<string>('All');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<string>('All');

  const totalCount = patients.length;

  // New patients registered in current reference month (September 2026)
  const newThisMonthCount = useMemo(() => {
    return patients.filter((p) => p.registrationDate.startsWith('2026-09')).length;
  }, [patients]);

  // Returning patients (patients with more than 1 appointment)
  const returningCount = useMemo(() => {
    const patientCounts = new Map<number, number>();
    appointments.forEach((a) => {
      patientCounts.set(a.patientId, (patientCounts.get(a.patientId) || 0) + 1);
    });
    let count = 0;
    patientCounts.forEach((val) => {
      if (val > 1) count++;
    });
    return count;
  }, [appointments]);

  const returningRate = totalCount > 0 ? Math.round((returningCount / totalCount) * 100) : 0;

  // Age group distribution
  const ageDistribution = useMemo(() => {
    let pediatric = 0; // < 18
    let youngAdult = 0; // 18 - 35
    let adult = 0; // 36 - 55
    let senior = 0; // 56+

    const currentYear = 2026;
    patients.forEach((p) => {
      if (!p.dob) return;
      const birthYear = new Date(p.dob).getFullYear();
      if (isNaN(birthYear)) return;
      const age = currentYear - birthYear;
      if (age < 18) pediatric++;
      else if (age <= 35) youngAdult++;
      else if (age <= 55) adult++;
      else senior++;
    });

    return [
      { name: 'Pediatric (<18)', count: pediatric, key: '<18' },
      { name: 'Young Adults (18-35)', count: youngAdult, key: '18-35' },
      { name: 'Adults (36-55)', count: adult, key: '36-55' },
      { name: 'Seniors (56+)', count: senior, key: '56+' },
    ];
  }, [patients]);

  // Gender Distribution
  const genderData = useMemo(() => {
    let male = 0;
    let female = 0;
    let other = 0;
    patients.forEach((p) => {
      if (p.gender === 'Male') male++;
      else if (p.gender === 'Female') female++;
      else other++;
    });
    const base = [
      { name: 'Female', value: female, color: '#EC4899' },
      { name: 'Male', value: male, color: '#3B82F6' },
    ];
    if (other > 0) {
      base.push({ name: 'Other', value: other, color: '#8B5CF6' });
    }
    return base;
  }, [patients]);

  // Allergy alert summary
  const allergyPatients = useMemo(() => {
    return patients.filter((p) => p.allergies && p.allergies.trim().toLowerCase() !== 'none');
  }, [patients]);

  // Filtered Patients List
  const filteredPatients = useMemo(() => {
    const currentYear = 2026;
    return patients.filter((p) => {
      if (genderFilter !== 'All' && p.gender !== genderFilter) return false;
      if (bloodFilter !== 'All' && p.bloodGroup !== bloodFilter) return false;

      if (selectedAgeGroup !== 'All') {
        if (!p.dob) return false;
        const birthYear = new Date(p.dob).getFullYear();
        if (isNaN(birthYear)) return false;
        const age = currentYear - birthYear;
        if (selectedAgeGroup === '<18' && age >= 18) return false;
        if (selectedAgeGroup === '18-35' && (age < 18 || age > 35)) return false;
        if (selectedAgeGroup === '36-55' && (age < 36 || age > 55)) return false;
        if (selectedAgeGroup === '56+' && age < 56) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
        const code = p.code.toLowerCase();
        const phone = p.phone.toLowerCase();
        const allergies = p.allergies.toLowerCase();
        if (!fullName.includes(q) && !code.includes(q) && !phone.includes(q) && !allergies.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [patients, genderFilter, bloodFilter, selectedAgeGroup, searchQuery]);

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* View Header */}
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
              <Users className="w-5 h-5 text-blue-600 mr-2" />
              Patient Analytics & Demographics
            </h2>
            <p className="text-xs text-slate-500">
              Patient registry distribution, age cohorts, retention rate, and medical alert profiles
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5 text-xs">
          <span className="px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-xl">
            {totalCount} Total Registered Patients
          </span>
          {onOpenAddPatient && (
            <button
              type="button"
              onClick={onOpenAddPatient}
              className="bg-sky-600 hover:bg-sky-700 text-white rounded-full px-4 py-2 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ New Patient</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Registered Patients
            </span>
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">{totalCount}</div>
            <p className="text-xs text-slate-400 font-medium mt-1 flex items-center">
              <TrendingUp className="w-3.5 h-3.5 mr-1 text-emerald-500" />
              {totalCount === 0 ? 'No patients registered yet' : `${totalCount} active profiles on file`}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              New Patients (Sep 2026)
            </span>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">{newThisMonthCount}</div>
            <p className="text-xs text-slate-400 mt-1">Registered this month</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Returning Patients
            </span>
            <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">{returningCount}</div>
            <p className="text-xs text-purple-700 font-semibold mt-1">
              {returningRate}% Patient Retention Rate
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Allergy Alerts Noted
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-amber-600">{allergyPatients.length}</div>
            <p className="text-xs text-slate-400 mt-1 truncate">
              {allergyPatients.length > 0
                ? allergyPatients
                    .slice(0, 3)
                    .map((p) => p.allergies)
                    .join(', ')
                : 'No allergy flags recorded'}
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Age Group Breakdown */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Age Bracket Distribution</h3>
              <p className="text-xs text-slate-500">Patient cohort breakdown by age categories</p>
            </div>
            {totalCount > 0 && <span className="text-xs font-semibold text-slate-400">Click bar to filter</span>}
          </div>

          {totalCount === 0 ? (
            <div className="h-60 w-full rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-6 space-y-2">
              <p className="text-xs font-bold text-slate-600">No age demographic data yet</p>
              <p className="text-[11px] text-slate-400">
                Register patients with a date of birth to populate age cohort distributions.
              </p>
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ageDistribution} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} tickLine={false} />
                  <Tooltip
                    formatter={(val: any) => [`${val} Patients`, 'Count']}
                    contentStyle={{ backgroundColor: '#1E293B', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Bar
                    dataKey="count"
                    fill="#3B82F6"
                    radius={[6, 6, 0, 0]}
                    onClick={(entry) => {
                      if (entry && entry.key) {
                        setSelectedAgeGroup(selectedAgeGroup === entry.key ? 'All' : entry.key);
                      }
                    }}
                    cursor="pointer"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Gender Distribution Pie */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Gender Distribution</h3>
            <p className="text-xs text-slate-500 mb-2">Patient demographic balance</p>

            {totalCount === 0 ? (
              <div className="h-44 w-full rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 flex items-center justify-center text-center px-4">
                <span className="text-xs text-slate-400">No patient gender data yet</span>
              </div>
            ) : (
              <div className="h-44 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderData.filter((g) => g.value > 0)}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {genderData
                        .filter((g) => g.value > 0)
                        .map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any, name: any) => [
                        `${val} Patients (${totalCount > 0 ? Math.round((Number(val) / totalCount) * 100) : 0}%)`,
                        name,
                      ]}
                      contentStyle={{ backgroundColor: '#1E293B', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className={`grid gap-2 mt-2 ${genderData.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {genderData.map((g) => {
                const pct = totalCount > 0 ? Math.round((g.value / totalCount) * 100) : 0;
                return (
                  <button
                    key={g.name}
                    onClick={() => setGenderFilter(genderFilter === g.name ? 'All' : (g.name as any))}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                      genderFilter === g.name
                        ? 'border-blue-600 bg-blue-50 font-bold'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-xs font-medium text-slate-600 block">{g.name}</span>
                    <span className="text-sm font-black text-slate-900">
                      {g.value} ({pct}%)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Patient Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Controls */}
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-slate-50/60">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Registered Patient Directory</h3>
            <p className="text-xs text-slate-500">
              Showing {filteredPatients.length} of {totalCount} patients. Click any row to view complete dental history.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedAgeGroup}
              onChange={(e) => setSelectedAgeGroup(e.target.value)}
              className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Ages</option>
              <option value="<18">Pediatric (&lt;18)</option>
              <option value="18-35">Young Adult (18-35)</option>
              <option value="36-55">Adult (36-55)</option>
              <option value="56+">Senior (56+)</option>
            </select>

            <select
              value={bloodFilter}
              onChange={(e) => setBloodFilter(e.target.value)}
              className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Blood Groups</option>
              <option value="O+">O+</option>
              <option value="A+">A+</option>
              <option value="B+">B+</option>
              <option value="AB+">AB+</option>
              <option value="O-">O-</option>
              <option value="A-">A-</option>
              <option value="B-">B-</option>
              <option value="AB-">AB-</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, code, phone..."
                className="text-xs pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Patients Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Patient</th>
                <th className="px-5 py-3">Age & Gender</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Blood Group</th>
                <th className="px-5 py-3">Medical / Allergy Flag</th>
                <th className="px-5 py-3">Registered On</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length > 0 ? (
                filteredPatients.map((p) => {
                  const birthYear = p.dob ? new Date(p.dob).getFullYear() : NaN;
                  const age = !isNaN(birthYear) ? 2026 - birthYear : null;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => onSelectPatient(p)}
                      className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center space-x-2.5">
                          <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                            {p.firstName?.[0] || ''}
                            {p.lastName?.[0] || ''}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">
                              {p.firstName} {p.lastName}
                            </span>
                            <span className="text-[11px] text-slate-400">{p.code}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-800 block">
                          {age !== null ? `${age} yrs` : '—'}
                        </span>
                        <span className="text-[11px] text-slate-400">{p.gender}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-medium text-slate-800 block">{p.phone}</span>
                        <span className="text-[11px] text-slate-400 truncate max-w-[140px] block">
                          {p.email || '—'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-md font-bold bg-slate-100 text-slate-800 text-[11px]">
                          {p.bloodGroup || '—'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {p.allergies && p.allergies !== 'None' ? (
                          <span className="px-2 py-0.5 rounded-full font-bold bg-rose-50 text-rose-700 border border-rose-200 text-[10px]">
                            {p.allergies}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">None</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">{p.registrationDate}</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPatient(p);
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 transition-colors inline-flex items-center cursor-pointer"
                        >
                          <Eye className="w-3 h-3 mr-1" /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                    {totalCount === 0 ? (
                      <div className="space-y-2">
                        <p className="font-semibold text-slate-600">No patients registered yet.</p>
                        {onOpenAddPatient && (
                          <button
                            type="button"
                            onClick={onOpenAddPatient}
                            className="px-3.5 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>+ New Patient</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="italic">No patients match your search and filter criteria.</span>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
