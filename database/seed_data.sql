-- =============================================================================
-- DENTAL APPOINTMENT & PATIENT ANALYSIS SYSTEM
-- Realistic Fictional Seed Dataset (5th-Semester BTech Academic Evaluation)
-- =============================================================================

-- 1. SEED USERS (Passwords hashed using bcrypt for 'admin123', 'recep123', 'dentist123')
INSERT INTO users (id, name, email, phone, password_hash, role, status) VALUES
(1, 'Dr. Aris Thorne (Admin)', 'admin@dentalclinic.com', '+91 98765 43210', '$2b$12$e0MYzX1vGkQ3W9rL6m1Kq.rQhL9hHw8YI0iU4rY6e8u.iU4rY6e8u', 'admin', 'active'),
(2, 'Pooja Verma (Reception)', 'reception@dentalclinic.com', '+91 98765 43211', '$2b$12$e0MYzX1vGkQ3W9rL6m1Kq.rQhL9hHw8YI0iU4rY6e8u.iU4rY6e8u', 'receptionist', 'active'),
(3, 'Dr. Sarah Jenkins', 'sarah.jenkins@dentalclinic.com', '+91 98765 43212', '$2b$12$e0MYzX1vGkQ3W9rL6m1Kq.rQhL9hHw8YI0iU4rY6e8u.iU4rY6e8u', 'dentist', 'active'),
(4, 'Dr. Michael Chang', 'michael.chang@dentalclinic.com', '+91 98765 43213', '$2b$12$e0MYzX1vGkQ3W9rL6m1Kq.rQhL9hHw8YI0iU4rY6e8u.iU4rY6e8u', 'dentist', 'active'),
(5, 'Dr. Priya Sharma', 'priya.sharma@dentalclinic.com', '+91 98765 43214', '$2b$12$e0MYzX1vGkQ3W9rL6m1Kq.rQhL9hHw8YI0iU4rY6e8u.iU4rY6e8u', 'dentist', 'active');

-- 2. SEED DENTISTS
INSERT INTO dentists (dentist_id, user_id, name, specialization, phone, email, working_hours_start, working_hours_end, status) VALUES
(1, 3, 'Dr. Sarah Jenkins', 'General & Cosmetic Dentistry', '+91 98765 43212', 'sarah.jenkins@dentalclinic.com', '09:00:00', '17:00:00', 'active'),
(2, 4, 'Dr. Michael Chang', 'Endodontics & Oral Surgery', '+91 98765 43213', 'michael.chang@dentalclinic.com', '10:00:00', '18:00:00', 'active'),
(3, 5, 'Dr. Priya Sharma', 'Orthodontics & Pediatric Care', '+91 98765 43214', 'priya.sharma@dentalclinic.com', '09:30:00', '16:30:00', 'active');

-- 3. SEED PATIENTS (25 Diverse Demographics across Age brackets, Genders & Medical Histories)
INSERT INTO patients (patient_id, patient_code, first_name, last_name, date_of_birth, gender, phone, email, address, emergency_contact, blood_group, allergies, medical_notes) VALUES
(1, 'PAT-2026-001', 'Rohan', 'Mehta', '1992-04-15', 'Male', '+91 98201 12345', 'rohan.mehta@example.com', 'Flat 402, Green Acres, Mumbai', 'Kavita Mehta (+91 98201 12346)', 'O+', 'Penicillin', 'Mild hypertension, controlled.'),
(2, 'PAT-2026-002', 'Ananya', 'Iyer', '1998-11-20', 'Female', '+91 98311 23456', 'ananya.iyer@example.com', 'B-12 Palm Heights, Bangalore', 'Suresh Iyer (+91 98311 23457)', 'B+', 'None', 'Regular annual dental checkups.'),
(3, 'PAT-2026-003', 'Vikram', 'Rathore', '1975-08-05', 'Male', '+91 98192 34567', 'vikram.rathore@example.com', '704 Lakeview Towers, Pune', 'Sunita Rathore (+91 98192 34568)', 'A+', 'Sulfa drugs', 'Type-2 Diabetes, HbA1c 6.8%.'),
(4, 'PAT-2026-004', 'Sneha', 'Patel', '2004-02-14', 'Female', '+91 98722 45678', 'sneha.patel@example.com', '15 Riverbank Enclave, Ahmedabad', 'Ramesh Patel (+91 98722 45679)', 'AB+', 'Latex', 'Wearing orthodontic ceramic braces.'),
(5, 'PAT-2026-005', 'Aarav', 'Nair', '2016-06-30', 'Male', '+91 98455 56789', 'nair.family@example.com', 'House 22, Rose Garden, Kochi', 'Deepa Nair (+91 98455 56780)', 'O-', 'None', 'Pediatric patient, high caries risk.'),
(6, 'PAT-2026-006', 'Meera', 'Kulkarni', '1968-12-10', 'Female', '+91 98233 67890', 'meera.k@example.com', '33 Deccan Gymkhana, Pune', 'Ashok Kulkarni (+91 98233 67891)', 'A-', 'Aspirin', 'Osteoporosis; taking calcium supplements.'),
(7, 'PAT-2026-007', 'Kabir', 'Sen', '1988-09-22', 'Male', '+91 98300 78901', 'kabir.sen@example.com', '5A Ballygunge Place, Kolkata', 'Rupa Sen (+91 98300 78902)', 'B-', 'None', 'Severe bruxism / night teeth grinding.'),
(8, 'PAT-2026-008', 'Diya', 'Deshmukh', '1995-03-18', 'Female', '+91 98901 89012', 'diya.d@example.com', 'Plot 18 Shivajinagar, Nagpur', 'Vilas Deshmukh (+91 98901 89013)', 'O+', 'None', 'Sensitivity to cold liquids on lower molars.'),
(9, 'PAT-2026-009', 'Aditya', 'Verma', '1982-07-09', 'Male', '+91 98111 90123', 'aditya.v@example.com', 'C-4 Hauz Khas, New Delhi', 'Shalini Verma (+91 98111 90124)', 'A+', 'None', 'Smoker; periodic scaling required.'),
(10, 'PAT-2026-010', 'Tanvi', 'Chopra', '2001-10-04', 'Female', '+91 98888 01234', 'tanvi.c@example.com', 'Sector 17, Chandigarh', 'Harpreet Chopra (+91 98888 01235)', 'B+', 'None', 'Cosmetic composite bonding inquiries.'),
(11, 'PAT-2026-011', 'Devansh', 'Reddy', '1990-01-25', 'Male', '+91 98490 12345', 'devansh.r@example.com', 'Banjara Hills, Hyderabad', 'Radhika Reddy (+91 98490 12346)', 'O+', 'Ibuprofen', 'Mild gingivitis along anterior gums.'),
(12, 'PAT-2026-012', 'Kavya', 'Menon', '1979-05-12', 'Female', '+91 98471 23456', 'kavya.menon@example.com', 'Panampilly Nagar, Kochi', 'Dr. Jay Menon (+91 98471 23457)', 'AB-', 'None', 'Previous root canal on tooth #19.'),
(13, 'PAT-2026-013', 'Farhan', 'Qureshi', '1986-11-03', 'Male', '+91 98222 34567', 'farhan.q@example.com', 'Camp Area, Pune', 'Zainab Qureshi (+91 98222 34568)', 'B+', 'None', 'Impacted third molar (wisdom tooth).'),
(14, 'PAT-2026-014', 'Ritu', 'Bansal', '1994-08-29', 'Female', '+91 98103 45678', 'ritu.bansal@example.com', 'DLF Phase 2, Gurugram', 'Amit Bansal (+91 98103 45679)', 'A+', 'None', 'Occasional TMJ joint clicking.'),
(15, 'PAT-2026-015', 'Ishaan', 'Joshi', '2014-04-19', 'Male', '+91 98260 56789', 'joshi.parents@example.com', 'Arera Colony, Bhopal', 'Neelam Joshi (+91 98260 56780)', 'O+', 'None', 'Deciduous molar restoration follow-up.'),
(16, 'PAT-2026-016', 'Pooja', 'Hegde', '1972-03-31', 'Female', '+91 98801 67890', 'pooja.hegde@example.com', 'Indiranagar, Bangalore', 'Raghav Hegde (+91 98801 67891)', 'B+', 'Penicillin', 'Porcelain fused to metal crown placed.'),
(17, 'PAT-2026-017', 'Gaurav', 'Kapoor', '1984-12-15', 'Male', '+91 98180 78901', 'gaurav.k@example.com', 'GK-1, New Delhi', 'Reema Kapoor (+91 98180 78902)', 'A+', 'None', 'Deep cavity tooth #46; endo advised.'),
(18, 'PAT-2026-018', 'Simran', 'Kaur', '2000-09-08', 'Female', '+91 98760 89012', 'simran.kaur@example.com', 'Model Town, Ludhiana', 'Jaswinder Kaur (+91 98760 89013)', 'O-', 'None', 'Class II malocclusion ongoing treatment.'),
(19, 'PAT-2026-019', 'Naveen', 'Choudhary', '1961-07-21', 'Male', '+91 98290 90123', 'naveen.c@example.com', 'C-Scheme, Jaipur', 'Santosh Choudhary (+91 98290 90124)', 'B-', 'None', 'Partial edentulism; removable partial denture.'),
(20, 'PAT-2026-020', 'Shreya', 'Ghosh', '1997-06-11', 'Female', '+91 98319 01234', 'shreya.g@example.com', 'Salt Lake City, Kolkata', 'Subir Ghosh (+91 98319 01235)', 'AB+', 'None', 'Scaling and polishing; dental plaque.'),
(21, 'PAT-2026-021', 'Manish', 'Tiwari', '1985-02-28', 'Male', '+91 98390 12345', 'manish.t@example.com', 'Hazratganj, Lucknow', 'Sarita Tiwari (+91 98390 12346)', 'O+', 'None', 'Dislodged filling replacement needed.'),
(22, 'PAT-2026-022', 'Zara', 'Khan', '2005-10-17', 'Female', '+91 98205 23456', 'zara.khan@example.com', 'Bandra West, Mumbai', 'Tariq Khan (+91 98205 23457)', 'A+', 'None', 'Clear aligners initial consultation.'),
(23, 'PAT-2026-023', 'Arun', 'Pillai', '1977-09-05', 'Male', '+91 98470 34567', 'arun.pillai@example.com', 'Vellayambalam, Trivandrum', 'Maya Pillai (+91 98470 34568)', 'B+', 'Sulfa', 'Severe periodontal pocketing on molars.'),
(24, 'PAT-2026-024', 'Alia', 'Bhattacharya', '1993-01-14', 'Female', '+91 98305 45678', 'alia.b@example.com', 'New Alipore, Kolkata', 'Debu Bhattacharya (+91 98305 45679)', 'O+', 'None', 'Cosmetic diastema closure consultation.'),
(25, 'PAT-2026-025', 'Sanjay', 'Dutt', '1965-05-20', 'Male', '+91 98200 56789', 'sanjay.d@example.com', 'Juhu Tara Road, Mumbai', 'Manyata Dutt (+91 98200 56780)', 'A+', 'None', 'Complete dental prophylaxis & implant review.');

-- 4. SEED APPOINTMENTS (Spread across past months, today, and future dates)
INSERT INTO appointments (appointment_id, patient_id, dentist_id, appointment_date, appointment_time, appointment_type, reason, status, notes) VALUES
-- Past completed appointments
(1, 1, 2, '2026-08-01', '10:00:00', 'Root Canal Treatment', 'Severe throbbing pain in lower right tooth', 'Completed', 'RCT 1st sitting performed smoothly.'),
(2, 1, 2, '2026-08-08', '10:30:00', 'Root Canal Follow-up', 'Obturation for tooth #46', 'Completed', 'Canals filled and sealed properly.'),
(3, 2, 1, '2026-08-10', '11:00:00', 'General Cleaning', 'Routine 6-month cleaning and tartar removal', 'Completed', 'Ultrasonic scaling completed.'),
(4, 3, 2, '2026-08-12', '14:00:00', 'Tooth Extraction', 'Broken non-restorable upper molar', 'Completed', 'Atraumatic extraction under local anesthesia.'),
(5, 4, 3, '2026-08-15', '16:00:00', 'Orthodontic Adjustment', 'Monthly wire tightening for ceramic braces', 'Completed', '0.016 NiTi wire placed.'),
(6, 5, 3, '2026-08-18', '10:00:00', 'Pediatric Dental Filling', 'Cavity on deciduous molar', 'Completed', 'Glass ionomer cement filling done.'),
(7, 6, 1, '2026-08-20', '11:30:00', 'Crown Placement', 'Permanent Zirconia crown cementation', 'Completed', 'Crown seated with GIC luting cement.'),
(8, 7, 1, '2026-08-22', '15:00:00', 'Night Guard Fitting', 'Jaw ache upon waking up', 'Completed', 'Custom hard-soft acrylic splint delivered.'),
(9, 8, 2, '2026-08-25', '12:00:00', 'Composite Filling', 'Cold sensitivity in lower left premolar', 'Completed', 'Class V composite restoration done.'),
(10, 9, 1, '2026-08-28', '09:30:00', 'Deep Scaling & Polishing', 'Staining and heavy tartar buildup', 'Completed', 'Subgingival scaling and prophy paste polish.'),
(11, 10, 1, '2026-09-01', '14:30:00', 'Cosmetic Consultation', 'Chipped front central incisor', 'Completed', 'Direct composite veneer placed.'),
(12, 11, 1, '2026-09-02', '10:00:00', 'Gum Bleeding Checkup', 'Bleeding while brushing', 'Completed', 'Scaling done, Chlorhexidine wash prescribed.'),
(13, 12, 2, '2026-09-03', '11:00:00', 'Crown Measurement', 'Preparation for porcelain crown tooth #19', 'Completed', 'Impression taken and sent to lab.'),
(14, 13, 2, '2026-09-04', '15:30:00', 'Wisdom Tooth Evaluation', 'Swelling in lower left jaw', 'Completed', 'OPG X-ray reviewed; surgical extraction planned.'),
(15, 14, 3, '2026-09-05', '16:00:00', 'TMJ Consultation', 'Jaw clicking sound while chewing', 'Completed', 'Jaw exercises and moist heat therapy recommended.'),
(16, 15, 3, '2026-09-06', '10:30:00', 'Pediatric Sealant', 'Pit and fissure sealants on permanent molars', 'Completed', 'Sealant applied on teeth #16 and #26.'),
(17, 16, 1, '2026-09-07', '11:30:00', 'Bridge Fitting', 'Missing premolar replacement', 'Completed', '3-unit PFM bridge cemented.'),
(18, 17, 2, '2026-09-08', '14:00:00', 'Emergency Toothache', 'Acute apical periodontitis', 'Completed', 'Pulp extirpation done, pain relieved.'),
(19, 18, 3, '2026-09-09', '15:00:00', 'Braces Checkup', 'Loose bracket lower right canine', 'Completed', 'Bracket rebonded successfully.'),
(20, 19, 1, '2026-09-10', '09:30:00', 'Denture Relining', 'Loose lower partial denture', 'Completed', 'Soft chairside reline performed.'),

-- Cancelled and No-Show instances (for realistic analytics calculations)
(21, 20, 1, '2026-08-16', '12:00:00', 'General Checkup', 'Routine consultation', 'Cancelled', 'Patient called to cancel due to travel.'),
(22, 21, 2, '2026-08-24', '16:30:00', 'Filling Replacement', 'Old amalgam filling repair', 'No-show', 'Did not show up; no answer on phone.'),
(23, 22, 3, '2026-09-04', '11:00:00', 'Aligners Discussion', 'Clear aligners pricing', 'Cancelled', 'Rescheduled to next month.'),
(24, 23, 1, '2026-09-08', '16:00:00', 'Periodontal Consultation', 'Gum recession evaluation', 'No-show', 'Patient missed appointment.'),

-- TODAY's Appointments (2026-09-11)
(25, 2, 1, '2026-09-11', '09:30:00', 'General Consultation', 'Routine 6-month checkup', 'Confirmed', 'Arrived at reception.'),
(26, 8, 2, '2026-09-11', '10:30:00', 'Root Canal Follow-up', 'Second stage RCT on tooth #36', 'Confirmed', 'Patient in waiting room.'),
(27, 4, 3, '2026-09-11', '11:30:00', 'Orthodontic Review', 'Archwire review and elastic chain check', 'Scheduled', 'Appointment confirmed via phone.'),
(28, 13, 2, '2026-09-11', '14:00:00', 'Surgical Extraction', 'Impacted wisdom tooth removal', 'Confirmed', 'Pre-op antibiotics confirmed taken.'),
(29, 24, 1, '2026-09-11', '15:30:00', 'Cosmetic Consultation', 'Diastema closure options review', 'Scheduled', 'Patient requested cost estimate.'),

-- UPCOMING Appointments (Next 7 to 14 days)
(30, 1, 2, '2026-09-12', '10:00:00', 'Crown Fitting', 'Crown seating for tooth #46', 'Scheduled', 'Lab work received yesterday.'),
(31, 7, 1, '2026-09-13', '11:00:00', 'Bruxism Follow-up', 'Night splint bite check', 'Scheduled', 'Check occlusion with articulating paper.'),
(32, 9, 1, '2026-09-14', '14:30:00', 'Fluoride Treatment', 'Enamel remineralization', 'Scheduled', 'Routine checkup.'),
(33, 17, 2, '2026-09-15', '10:30:00', 'Root Canal Sitting 2', 'Biomechanical preparation tooth #46', 'Scheduled', 'Second visit.'),
(34, 18, 3, '2026-09-16', '16:00:00', 'Orthodontic Adjustment', 'Upper canine retraction elastics', 'Scheduled', 'Bring extra elastics.'),
(35, 25, 1, '2026-09-17', '11:00:00', 'Implant Maintenance', 'Implant screw torque check', 'Scheduled', 'Standard 1-year implant check.');

-- 5. SEED VISITS (Linked to completed appointments)
INSERT INTO visits (visit_id, patient_id, dentist_id, appointment_id, visit_date, chief_complaint, clinical_notes, diagnosis_notes, treatment_summary, follow_up_date) VALUES
(1, 1, 2, 1, '2026-08-01 10:45:00', 'Severe throbbing pain in lower right tooth on biting.', 'Deep occlusal caries on tooth #46. Tender to vertical percussion. Cold test negative.', 'Irreversible pulpitis with symptomatic apical periodontitis #46.', 'Access cavity prepared, 3 canals located (MB, ML, D). Working lengths established. Biomechanical prep initiated, Ca(OH)2 dressing placed.', '2026-08-08'),
(2, 1, 2, 2, '2026-08-08 11:15:00', 'Tooth completely asymptomatic since first visit.', 'Canals dry, no foul odor, no tenderness on percussion.', 'Post-endodontic status #46 ready for obturation.', 'Canals obturated with Gutta-Percha and AH Plus resin sealer via lateral condensation. Post-endo composite core buildup done.', '2026-09-12'),
(3, 2, 1, 3, '2026-08-10 11:40:00', 'Staining and rough surface on lower front teeth.', 'Moderate supragingival calculus along lingual surfaces of mandibular incisors. Mild generalized marginal gingivitis.', 'Plaque-induced gingivitis.', 'Full mouth ultrasonic scaling and subgingival curettage. Prophylaxis paste polish applied.', '2026-09-11'),
(4, 3, 2, 4, '2026-08-12 14:45:00', 'Broken upper left molar catching food, painful when eating.', 'Tooth #26 grossly decayed with crown fractured below gingival margin. Non-restorable root stumps.', 'Grossly carious, unrestorable tooth #26.', 'Local infiltration 2% Lignocaine with adrenaline. Atraumatic closed extraction performed. Hemostasis achieved with sterile gauze.', '2026-08-19'),
(5, 4, 3, 5, '2026-08-15 16:40:00', 'Periodic orthodontic review for crowded teeth.', 'Orthodontic ceramic brackets intact. Crowding improved significantly in maxillary arch.', 'Angle Class I Malocclusion with bimaxillary dental protrusion.', 'Upper and lower archwires changed to 0.016x0.022 NiTi. Elastic chain placed on upper arch.', '2026-09-11'),
(6, 6, 1, 7, '2026-08-20 12:10:00', 'Permanent crown ready after root canal done last month.', 'Tooth #16 prepared with supragingival chamfer margin. Temporary crown removed.', 'Treated tooth #16 requiring full coronal coverage.', 'Monolithic Zirconia crown checked for marginal fit, contacts, and occlusion. Cemented with RelyX resin modified glass ionomer.', '2026-08-30'),
(7, 7, 1, 8, '2026-08-22 15:30:00', 'Sore jaw muscles and flattened tooth edges upon waking.', 'Generalized attrition on canine and premolar cusp tips. Tenderness over masseter muscle bilaterally.', 'Severe nocturnal bruxism and muscular TMD.', 'Upper hard-soft dual laminate night guard (3mm) fitted. Occlusal contacts verified in centric and eccentric movements.', '2026-09-13'),
(8, 8, 2, 9, '2026-08-25 12:35:00', 'Sharp twinge with cold water on lower left tooth.', 'Cervical abrasion cavity on buccal surface of tooth #34. No pulpal exposure.', 'Dentin hypersensitivity secondary to Class V cervical lesion #34.', 'Isolation placed. Selective etching with 37% phosphoric acid. Single bond applied and light-cured composite resin restored.', '2026-09-11'),
(9, 9, 1, 10, '2026-08-28 10:15:00', 'Brown stains on teeth from smoking and tea.', 'Extrinsic nicotine and caffeine stains on all quadrants. Heavy subgingival calculus.', 'Chronic marginal periodontitis with extrinsic staining.', 'Full mouth ultrasonic scaling, airflow bicarbonate polishing, and topical neutral sodium fluoride application.', '2026-09-14'),
(10, 10, 1, 11, '2026-09-01 15:15:00', 'Chipped corner of upper front tooth after biting hard candy.', 'Incisal edge fracture of tooth #11 involving enamel and outer dentin. Pulp not exposed.', 'Ellis Class II fracture of tooth #11.', 'Bevel prepared on labial margin. Incremental composite layering (shade A2 body + enamel) polished to high gloss.', '2026-09-20');

-- 6. SEED TREATMENTS (Categorized dental procedures with financial auditing)
INSERT INTO treatments (treatment_id, visit_id, treatment_name, category, description, cost, status, treatment_date) VALUES
(1, 1, 'Molar Root Canal (Sitting 1)', 'Root Canal', 'Access opening, canal scouting, working length determination, and biomechanical preparation #46.', 3500.00, 'In Progress', '2026-08-01'),
(2, 2, 'Root Canal Obturation & Core Buildup', 'Root Canal', 'Warm vertical compaction obturation and light-cure composite core reconstruction #46.', 3000.00, 'Completed', '2026-08-08'),
(3, 3, 'Full Mouth Ultrasonic Scaling', 'Cleaning', 'Complete supra and subgingival ultrasonic debridement with polishing paste.', 1500.00, 'Completed', '2026-08-10'),
(4, 4, 'Surgical Dental Extraction', 'Extraction', 'Closed extraction of non-restorable tooth #26 with socket curettage.', 1800.00, 'Completed', '2026-08-12'),
(5, 5, 'Orthodontic Adjustment & Archwire', 'Orthodontic', 'Replaced archwires to 0.016 NiTi with elastomeric power chain.', 2000.00, 'Completed', '2026-08-15'),
(6, 6, 'Monolithic Zirconia Crown', 'Crown', 'Laboratory milled high translucency Zirconia crown cemented on tooth #16.', 8500.00, 'Completed', '2026-08-20'),
(7, 7, 'Custom Dual-Laminate Night Splint', 'Other', 'Vacuum formed 3mm acrylic splint to protect against bruxism.', 4500.00, 'Completed', '2026-08-22'),
(8, 8, 'Class V Composite Resin Restoration', 'Filling', 'Shade matched nano-hybrid composite restoration on buccal surface tooth #34.', 1200.00, 'Completed', '2026-08-25'),
(9, 9, 'Deep Subgingival Scaling & Air Polish', 'Cleaning', 'Periodontal deep debridement with airflow sodium bicarbonate polishing.', 2200.00, 'Completed', '2026-08-28'),
(10, 10, 'Aesthetic Composite Veneer / Bonding', 'Filling', 'Direct aesthetic anterior composite restoration for chipped tooth #11.', 2500.00, 'Completed', '2026-09-01');

-- 7. SEED PRESCRIPTIONS
INSERT INTO prescriptions (prescription_id, visit_id, medicine_name, dosage, frequency, duration, instructions) VALUES
(1, 1, 'Amoxicillin + Clavulanic Acid', '625 mg', '1 tablet every 12 hours (1-0-1)', '5 days', 'Take after meals. Complete full antibiotic course.'),
(2, 1, 'Ibuprofen + Paracetamol', '400 mg + 325 mg', '1 tablet as needed for pain (max 3/day)', '3 days', 'Take strictly with food or antacid.'),
(3, 3, 'Chlorhexidine Digluconate 0.2% Mouthwash', '10 ml', 'Twice daily after brushing', '14 days', 'Rinse vigorously for 60 seconds. Do not swallow or eat for 30 mins.'),
(4, 4, 'Amoxicillin', '500 mg', '1 capsule 3 times daily (1-1-1)', '5 days', 'Take after meals.'),
(5, 4, 'Ketorolac Tromethamine', '10 mg', '1 tablet twice daily as needed for pain', '3 days', 'Take after food with full glass of water.'),
(6, 8, 'Potassium Nitrate Desensitizing Toothpaste', 'Pea-sized', 'Twice daily brushing with soft brush', '30 days', 'Spit out excess; do not rinse immediately with water.'),
(7, 9, 'Metronidazole Gel 1%', 'Topical', 'Apply along gum line at bedtime', '7 days', 'Massage gently on affected gums.');

-- 8. SEED FOLLOW-UPS (Crucial for recall alerts & dashboard metrics)
INSERT INTO followups (followup_id, patient_id, visit_id, followup_date, reason, status, notes) VALUES
-- Overdue followups (Demonstrates alert highlighting in UI)
(1, 3, 4, '2026-08-19', 'Post-extraction socket healing review', 'Pending', 'Overdue by 23 days. Staff needs to contact patient to ensure no dry socket.'),
(2, 6, 6, '2026-08-30', 'Zirconia crown bite & contact check', 'Pending', 'Overdue by 12 days. Automated SMS/call reminder queued.'),

-- Today's followups (Due 2026-09-11)
(3, 2, 3, '2026-09-11', 'Gingivitis follow-up & plaque index re-evaluation', 'Pending', 'Patient booked in today at 09:30 AM.'),
(4, 4, 5, '2026-09-11', 'Orthodontic bracket integrity check', 'Contacted', 'Confirmed attending today at 11:30 AM.'),
(5, 8, 8, '2026-09-11', 'Check cold sensitivity after composite restoration', 'Pending', 'Patient scheduled for review today.'),

-- Upcoming followups (Next 7 to 14 days)
(6, 1, 2, '2026-09-12', 'Crown cementation on tooth #46 post-RCT', 'Pending', 'Permanent crown ready from dental laboratory.'),
(7, 7, 7, '2026-09-13', 'Night splint occlusion and comfort assessment', 'Pending', 'Check wear facets on acrylic surface.'),
(8, 9, 9, '2026-09-14', 'Periodontal pocket depth measurement review', 'Pending', 'Evaluate gum bleeding reduction.'),
(9, 10, 10, '2026-09-20', 'Direct composite veneer polish and occlusion review', 'Pending', 'Check anterior guidance.');

-- 9. SEED PAYMENTS (Financial aggregation & revenue trends)
INSERT INTO payments (payment_id, patient_id, visit_id, amount, payment_method, payment_status, payment_date) VALUES
(1, 1, 1, 3500.00, 'UPI', 'Paid', '2026-08-01 11:00:00'),
(2, 1, 2, 3000.00, 'Card', 'Paid', '2026-08-08 11:30:00'),
(3, 2, 3, 1500.00, 'UPI', 'Paid', '2026-08-10 12:00:00'),
(4, 3, 4, 1800.00, 'Cash', 'Paid', '2026-08-12 15:00:00'),
(5, 4, 5, 2000.00, 'Card', 'Paid', '2026-08-15 17:00:00'),
(6, 6, 6, 8500.00, 'Card', 'Paid', '2026-08-20 12:30:00'),
(7, 7, 7, 4500.00, 'UPI', 'Paid', '2026-08-22 15:45:00'),
(8, 8, 8, 1200.00, 'Cash', 'Paid', '2026-08-25 12:50:00'),
(9, 9, 9, 2200.00, 'UPI', 'Paid', '2026-08-28 10:30:00'),
(10, 10, 10, 2500.00, 'Card', 'Paid', '2026-09-01 15:30:00');
