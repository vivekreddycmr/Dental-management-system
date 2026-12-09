import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  UserPlus,
  User,
  Phone,
  Mail,
  MapPin,
  Heart,
  AlertTriangle,
  FileText,
  Calendar,
  Shield,
} from 'lucide-react';
import { Patient } from '../types';

interface AddPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  patients: Patient[];
  todayDateStr: string;
  onAddPatient: (patient: Patient) => void;
}

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const GENDERS = ['Male', 'Female', 'Other'] as const;

export const AddPatientModal: React.FC<AddPatientModalProps> = ({
  isOpen,
  onClose,
  patients,
  todayDateStr,
  onAddPatient,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [allergies, setAllergies] = useState('None');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const nextId = useMemo(() => {
    if (patients.length === 0) return 1;
    return Math.max(...patients.map((p) => p.id)) + 1;
  }, [patients]);

  const nextCode = useMemo(() => {
    return `PT-${String(nextId).padStart(4, '0')}`;
  }, [nextId]);

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setDob('');
    setGender('Male');
    setPhone('');
    setEmail('');
    setAddress('');
    setEmergencyContact('');
    setBloodGroup('O+');
    setAllergies('None');
    setMedicalNotes('');
    setError(null);
  };

  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedFirst || !trimmedLast || !trimmedPhone) {
      setError('Please fill in First Name, Last Name, and Phone Number.');
      return;
    }

    const newPatient: Patient = {
      id: nextId,
      code: nextCode,
      firstName: trimmedFirst,
      lastName: trimmedLast,
      dob: dob.trim(),
      gender,
      phone: trimmedPhone,
      email: email.trim(),
      address: address.trim(),
      emergencyContact: emergencyContact.trim(),
      bloodGroup: bloodGroup || 'O+',
      allergies: allergies.trim() || 'None',
      medicalNotes: medicalNotes.trim(),
      registrationDate: todayDateStr,
    };

    onAddPatient(newPatient);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-patient-modal-title"
    >
      <div
        className="fixed inset-0 cursor-pointer"
        onClick={onClose}
        aria-label="Close modal"
      />

      <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-slate-200/80 animate-in zoom-in-95 duration-150 overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center space-x-3.5">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-xs">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <h3 id="add-patient-modal-title" className="text-lg font-bold text-slate-900 tracking-tight">
                  Register New Patient
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 font-mono">
                  {nextCode}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Registration Date: {todayDateStr} • Electronic Dental Record Intake
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="px-6 py-5 overflow-y-auto space-y-5 text-xs text-slate-700">
            {error && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Personal Identity Section */}
            <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/70 space-y-3.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
                <User className="w-3.5 h-3.5 text-sky-600 mr-1.5" />
                Personal Information
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="patient-first-name" className="block font-semibold text-slate-700 mb-1">
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="patient-first-name"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Rohan"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="patient-last-name" className="block font-semibold text-slate-700 mb-1">
                    Last Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="patient-last-name"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Mehta"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="patient-dob" className="block font-semibold text-slate-700 mb-1 flex items-center">
                    <Calendar className="w-3 h-3 text-slate-400 mr-1" />
                    Date of Birth
                  </label>
                  <input
                    id="patient-dob"
                    type="date"
                    max={todayDateStr}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Gender
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {GENDERS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          gender === g
                            ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Details Section */}
            <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/70 space-y-3.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
                <Phone className="w-3.5 h-3.5 text-sky-600 mr-1.5" />
                Contact & Emergency Information
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="patient-phone" className="block font-semibold text-slate-700 mb-1">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="patient-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="patient-email" className="block font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="patient-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="patient@example.com"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="patient-address" className="block font-semibold text-slate-700 mb-1">
                    Residential Address
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="patient-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street address, area, city"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="patient-emergency" className="block font-semibold text-slate-700 mb-1 flex items-center">
                    <Shield className="w-3 h-3 text-slate-400 mr-1" />
                    Emergency Contact
                  </label>
                  <input
                    id="patient-emergency"
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="Name and phone number (e.g. Priya Mehta +91 98765 00000)"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Clinical Profile Section */}
            <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/70 space-y-3.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
                <Heart className="w-3.5 h-3.5 text-rose-500 mr-1.5" />
                Clinical Profile & Alerts
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="patient-blood-group" className="block font-semibold text-slate-700 mb-1">
                    Blood Group
                  </label>
                  <select
                    id="patient-blood-group"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all font-semibold text-slate-800"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="patient-allergies" className="block font-semibold text-slate-700 mb-1 flex items-center">
                    <AlertTriangle className="w-3 h-3 text-amber-500 mr-1" />
                    Known Allergies
                  </label>
                  <input
                    id="patient-allergies"
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="None, Penicillin, Latex..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="patient-medical-notes" className="block font-semibold text-slate-700 mb-1 flex items-center">
                    <FileText className="w-3 h-3 text-slate-400 mr-1" />
                    Medical History & Clinical Notes
                  </label>
                  <textarea
                    id="patient-medical-notes"
                    rows={3}
                    value={medicalNotes}
                    onChange={(e) => setMedicalNotes(e.target.value)}
                    placeholder="Relevant conditions, ongoing medications, dental anxieties, or special precautions..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-between shrink-0">
            <span className="text-[11px] text-slate-400">
              <span className="text-rose-500 font-bold">*</span> Required fields
            </span>
            <div className="flex items-center space-x-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Register Patient</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
