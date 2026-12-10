import React, { useState } from 'react';
import { Settings, X, Database, Check, RotateCcw, AlertTriangle, Sparkles } from 'lucide-react';

interface SettingsModalProps {
  onClose: () => void;
  onResetAllData?: () => void;
  onLoadSampleData?: () => void;
  totalClinicalRecords?: number;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  onResetAllData,
  onLoadSampleData,
  totalClinicalRecords = 0,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleConfirmReset = () => {
    if (onResetAllData) {
      onResetAllData();
    }
    setConfirmingReset(false);
    setStatusMessage('Demo workspace reset to blank state (doctor profiles preserved).');
  };

  const handleLoadDemo = () => {
    if (onLoadSampleData) {
      onLoadSampleData();
    }
    setConfirmingReset(false);
    setStatusMessage('Indian dental clinic sample dataset loaded across all modules.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="fixed inset-0 cursor-pointer" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Clinic Configuration</h3>
              <p className="text-xs text-slate-400">DentalCare Pro Operational Parameters</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="font-bold text-slate-800 block">Clinic Operating Hours</span>
            <p className="text-slate-500">Monday - Saturday • 09:00 AM – 06:00 PM</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="font-bold text-slate-800 block">Operatory Dental Chairs</span>
            <p className="text-slate-500">3 Operatories (Endodontics, Orthodontics, Prosthodontics)</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="font-bold text-slate-800 block">Schema Alignment</span>
            <p className="text-slate-500">3NF Normalized Relational Architecture</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-between text-emerald-800 font-bold">
            <span className="flex items-center">
              <Database className="w-4 h-4 mr-1.5 text-emerald-600" />
              Local Storage Persistence Active ({totalClinicalRecords} records)
            </span>
            <Check className="w-4 h-4 text-emerald-600" />
          </div>

          {(onResetAllData || onLoadSampleData) && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div>
                <span className="font-bold text-slate-900 block">Demo Workspace Controls</span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Switch cleanly between a blank slate and the Bengaluru dental clinic demo dataset.
                </p>
              </div>

              {statusMessage && (
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold text-[11px] flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {confirmingReset ? (
                <div className="p-2.5 rounded-xl bg-white border border-rose-200 space-y-2">
                  <p className="text-[11px] font-bold text-rose-800 flex items-center">
                    <AlertTriangle className="w-3.5 h-3.5 mr-1 text-rose-600 shrink-0" />
                    Confirm wiping all patient &amp; clinical demo data?
                  </p>
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmReset}
                      className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {onLoadSampleData && (
                    <button
                      type="button"
                      onClick={handleLoadDemo}
                      className="py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-2xs"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Load Indian Sample Data</span>
                    </button>
                  )}

                  {onResetAllData && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmingReset(true);
                        setStatusMessage(null);
                      }}
                      className="py-2 px-3 rounded-xl bg-white hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 font-bold transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Demo Data</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
