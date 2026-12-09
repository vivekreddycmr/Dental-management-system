import React, { useState, useEffect } from 'react';
import { X, Mail, Phone, Shield, Building2, Award, Clock, Check, Edit2, LogOut } from 'lucide-react';
import { ActiveUser } from '../types';

interface UserProfileModalProps {
  onClose: () => void;
  currentUser?: ActiveUser | null;
  onUpdateCurrentUser?: (updates: Partial<ActiveUser>) => void;
  onSignOut?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  onClose,
  currentUser,
  onUpdateCurrentUser,
  onSignOut,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || 'Dr. Aris Thorne');
  const [email, setEmail] = useState(currentUser?.email || 'aris.thorne@dentalcare.pro');
  const [phone, setPhone] = useState(currentUser?.phone || '+1 (555) 234-8901');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setPhone(currentUser.phone);
    }
  }, [currentUser]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateCurrentUser) {
      onUpdateCurrentUser({ name: name.trim(), email: email.trim(), phone: phone.trim() });
    }
    setIsEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const initials = currentUser?.initials || 'AT';
  const roleLabel = currentUser?.role || 'Clinic Administrator';
  const isAdmin = currentUser ? currentUser.isAdmin : true;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3.5">
            <div className="relative">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                {initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-slate-900">{name}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-100">
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-400">{roleLabel} • DentalCare Pro</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {savedNotice && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Profile information updated successfully.</span>
          </div>
        )}

        {/* Profile Content */}
        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-hidden"
                required
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold shadow-xs transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3.5 text-xs">
            {/* Account Details Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-1">
                <div className="flex items-center text-slate-400 space-x-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Email</span>
                </div>
                <p className="font-semibold text-slate-800 break-all">{email}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-1">
                <div className="flex items-center text-slate-400 space-x-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Phone</span>
                </div>
                <p className="font-semibold text-slate-800">{phone}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-1">
                <div className="flex items-center text-slate-400 space-x-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Clinic Branch</span>
                </div>
                <p className="font-semibold text-slate-800">Central Practice • Suite 400</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-1">
                <div className="flex items-center text-slate-400 space-x-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">License ID</span>
                </div>
                <p className="font-semibold text-slate-800">DENT-REG-84920</p>
              </div>
            </div>

            {/* Role & Access Info */}
            <div className="p-3 rounded-2xl bg-sky-50/50 border border-sky-100 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-sky-800 font-bold">
                  <Shield className="w-3.5 h-3.5 text-sky-600" />
                  <span>{isAdmin ? 'Administrative Permissions' : 'Clinical Specialist Access'}</span>
                </div>
                <span className="text-[10px] font-bold text-sky-700 bg-sky-100/70 px-2 py-0.5 rounded-full">
                  {isAdmin ? 'Full Access' : 'Clinician'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {isAdmin
                  ? 'Superuser privileges enabled for staff schedules, patient records, financial reports, and practice configuration.'
                  : 'Clinical privileges enabled for patient consultations, treatment charting, prescriptions, and operatory schedules.'}
              </p>
            </div>

            {/* Session Info */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500">
              <div className="flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Session Active • Logged in since 08:30 AM</span>
              </div>
              <span className="text-emerald-600 font-semibold flex items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1" />
                Verified
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        {!isEditing && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsEditing(true)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Edit Details</span>
              </button>
              {onSignOut && (
                <button
                  onClick={() => {
                    onClose();
                    onSignOut();
                  }}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-600 font-medium text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
