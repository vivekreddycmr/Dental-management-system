import { Dentist, Patient, Appointment, Visit, Treatment, Prescription, Followup, Payment } from '../types';

export const INITIAL_DENTISTS: Dentist[] = [
  {
    id: 1,
    name: 'Dr. Sarah Jenkins',
    specialization: 'General & Cosmetic Dentistry',
    phone: '+91 98765 43212',
    email: 'sarah.jenkins@dentalclinic.com',
    workingHoursStart: '09:00 AM',
    workingHoursEnd: '05:00 PM',
    status: 'active',
  },
  {
    id: 2,
    name: 'Dr. Michael Chang',
    specialization: 'Endodontics & Oral Surgery',
    phone: '+91 98765 43213',
    email: 'michael.chang@dentalclinic.com',
    workingHoursStart: '10:00 AM',
    workingHoursEnd: '06:00 PM',
    status: 'active',
  },
  {
    id: 3,
    name: 'Dr. Priya Sharma',
    specialization: 'Orthodontics & Pediatric Care',
    phone: '+91 98765 43214',
    email: 'priya.sharma@dentalclinic.com',
    workingHoursStart: '09:30 AM',
    workingHoursEnd: '04:30 PM',
    status: 'active',
  },
];

export const INITIAL_PATIENTS: Patient[] = [];

export const INITIAL_APPOINTMENTS: Appointment[] = [];

export const INITIAL_VISITS: Visit[] = [];

export const INITIAL_TREATMENTS: Treatment[] = [];

export const INITIAL_PRESCRIPTIONS: Prescription[] = [];

export const INITIAL_FOLLOWUPS: Followup[] = [];

export const INITIAL_PAYMENTS: Payment[] = [];
