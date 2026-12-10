export type Role = 'admin' | 'receptionist' | 'dentist';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: 'active' | 'inactive';
}

export interface Dentist {
  id: number;
  name: string;
  specialization: string;
  phone: string;
  email: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  status: 'active' | 'inactive';
}

export interface Patient {
  id: number;
  code: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  emergencyContact: string;
  bloodGroup: string;
  allergies: string;
  medicalNotes: string;
  registrationDate: string;
  insuranceProvider?: string;
}

export type AppointmentStatus = 'Scheduled' | 'Confirmed' | 'Completed' | 'Cancelled' | 'No-show';

export interface Appointment {
  id: number;
  patientId: number;
  dentistId: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM AM/PM
  type: string;
  reason: string;
  status: AppointmentStatus;
  notes: string;
}

export interface Visit {
  id: number;
  patientId: number;
  dentistId: number;
  appointmentId: number;
  visitDate: string;
  chiefComplaint: string;
  clinicalNotes: string;
  diagnosisNotes: string;
  treatmentSummary: string;
  followUpDate?: string;
}

export type TreatmentCategory = 'Root Canal' | 'Cleaning' | 'Extraction' | 'Orthodontic' | 'Crown' | 'Filling' | 'Other';

export interface Treatment {
  id: number;
  visitId: number;
  name: string;
  category: TreatmentCategory;
  description: string;
  cost: number;
  status: 'In Progress' | 'Completed' | 'Pending';
  treatmentDate: string;
  paymentStatus?: 'Paid' | 'Pending';
  paymentMethod?: PaymentMethod;
}

export interface Prescription {
  id: number;
  visitId: number;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export type FollowupStatus = 'Pending' | 'Contacted' | 'Completed' | 'Cancelled';

export interface Followup {
  id: number;
  patientId: number;
  visitId: number;
  followupDate: string;
  reason: string;
  status: FollowupStatus;
  notes: string;
}

export type PaymentMethod = 'UPI' | 'Card' | 'Cash' | 'Bank Transfer' | 'Net Banking';
export type PaymentStatus = 'Paid' | 'Pending' | 'Cancelled' | 'Refunded';

export interface Payment {
  id: number;
  patientId: number;
  visitId: number;
  treatmentId?: number;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paymentDate: string;
}

export interface ActiveUser {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  role: string;
  initials: string;
  isAdmin: boolean;
  dentistId?: number;
  specialization?: string;
}

