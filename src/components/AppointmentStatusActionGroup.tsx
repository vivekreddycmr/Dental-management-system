import React, { useState, useRef, useEffect } from 'react';
import { Appointment, AppointmentStatus } from '../types';
import { MoreVertical, CheckCircle, Check, X, AlertTriangle, AlertCircle } from 'lucide-react';

interface AppointmentStatusActionGroupProps {
  appointment: Appointment;
  onUpdateStatus: (appointmentId: number, status: AppointmentStatus, notes?: string) => void;
  size?: 'sm' | 'md';
}

export const AppointmentStatusActionGroup: React.FC<AppointmentStatusActionGroupProps> = ({
  appointment,
  onUpdateStatus,
  size = 'md',
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    action: 'Cancelled' | 'No-show';
    title: string;
    message: string;
  } | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const { status, id } = appointment;

  // Status badge style helper matching design specs:
  // Scheduled -> Blue/neutral
  // Confirmed -> Green/success
  // Completed -> Subtle completed style
  // Cancelled -> Red/error
  // No-show -> Orange/warning
  const getBadgeStyle = (st: AppointmentStatus) => {
    switch (st) {
      case 'Scheduled':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Confirmed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Completed':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'No-show':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // Direct workflow transition handlers
  const handleConfirm = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateStatus(id, 'Confirmed');
  };

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateStatus(id, 'Completed');
  };

  // Menu action triggering confirmation dialog
  const promptCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    setConfirmModal({
      isOpen: true,
      action: 'Cancelled',
      title: 'Cancel Appointment',
      message: `Are you sure you want to cancel this appointment for ${appointment.date} at ${appointment.time}?`,
    });
  };

  const promptNoShow = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    setConfirmModal({
      isOpen: true,
      action: 'No-show',
      title: 'Mark as No-show',
      message: `Mark this appointment as No-show? The slot for ${appointment.time} will be recorded as unattended.`,
    });
  };

  const handleConfirmAction = () => {
    if (confirmModal) {
      onUpdateStatus(id, confirmModal.action);
      setConfirmModal(null);
    }
  };

  const btnPadding = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';
  const badgePadding = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  return (
    <div
      className="inline-flex items-center space-x-1.5 shrink-0"
      onClick={(e) => e.stopPropagation()}
    >
      {/* 1. CURRENT STATUS BADGE (Single clear badge) */}
      <span
        className={`inline-flex items-center rounded-full font-bold border ${badgePadding} ${getBadgeStyle(
          status
        )} whitespace-nowrap shadow-2xs`}
      >
        {status}
      </span>

      {/* 2. RELEVANT WORKFLOW ACTIONS (Simplified: Only show relevant next action) */}
      {status === 'Scheduled' && (
        <>
          <button
            type="button"
            onClick={handleConfirm}
            className={`inline-flex items-center space-x-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-bold transition-all cursor-pointer ${btnPadding} shadow-2xs active:scale-95`}
            title="Confirm this appointment"
          >
            <Check className="w-3 h-3" />
            <span>Confirm</span>
          </button>

          {/* More actions dropdown (Cancel / No-show) */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(!isMenuOpen);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
              title="More options"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-200/90 py-1 z-50 text-xs animate-in fade-in zoom-in-95">
                <button
                  type="button"
                  onClick={promptCancel}
                  className="w-full text-left px-3 py-2 text-rose-600 hover:bg-rose-50 flex items-center space-x-2 transition-colors cursor-pointer font-medium"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel appointment</span>
                </button>
                <button
                  type="button"
                  onClick={promptNoShow}
                  className="w-full text-left px-3 py-2 text-amber-700 hover:bg-amber-50 flex items-center space-x-2 transition-colors cursor-pointer font-medium"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Mark as No-show</span>
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {status === 'Confirmed' && (
        <>
          <button
            type="button"
            onClick={handleComplete}
            className={`inline-flex items-center space-x-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold transition-all cursor-pointer ${btnPadding} shadow-2xs active:scale-95`}
            title="Complete this appointment"
          >
            <CheckCircle className="w-3 h-3" />
            <span>Complete</span>
          </button>

          {/* More actions dropdown (Cancel / No-show) */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(!isMenuOpen);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
              title="More options"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-200/90 py-1 z-50 text-xs animate-in fade-in zoom-in-95">
                <button
                  type="button"
                  onClick={promptCancel}
                  className="w-full text-left px-3 py-2 text-rose-600 hover:bg-rose-50 flex items-center space-x-2 transition-colors cursor-pointer font-medium"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel appointment</span>
                </button>
                <button
                  type="button"
                  onClick={promptNoShow}
                  className="w-full text-left px-3 py-2 text-amber-700 hover:bg-amber-50 flex items-center space-x-2 transition-colors cursor-pointer font-medium"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Mark as No-show</span>
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* FINAL STATUSES (Completed, Cancelled, No-show):
          No extra action buttons are shown, strictly preserving clean rows! */}

      {/* 3. COMPACT CONFIRMATION MODAL FOR CANCEL & NO-SHOW */}
      {confirmModal && confirmModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in"
          onClick={(e) => {
            e.stopPropagation();
            setConfirmModal(null);
          }}
        >
          <div
            className="bg-white rounded-2xl p-5 max-w-sm w-full shadow-2xl border border-slate-200 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start space-x-3 mb-3">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  confirmModal.action === 'Cancelled'
                    ? 'bg-rose-100 text-rose-600'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">{confirmModal.title}</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {confirmModal.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 mt-5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-colors shadow-2xs cursor-pointer ${
                  confirmModal.action === 'Cancelled'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
