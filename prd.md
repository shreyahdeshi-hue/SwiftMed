# Product Requirements Document (PRD): SwiftMed – Smart Healthcare and Medical Emergency

**Document Version:** 1.0  
**Last Updated:** December 8, 2026  
**Status:** Draft for Review  
**Project Folder:** `SwiftMed`  

---

## Table of Contents

1. [Project Introduction](#1-project-introduction)
2. [User Roles and Permissions](#2-user-roles-and-permissions)
3. [Public Website Requirements](#3-public-website-requirements)
4. [Patient Module](#4-patient-module)
5. [Doctor Module](#5-doctor-module)
6. [Department Admin Module](#6-department-admin-module)
7. [Super Admin Module](#7-super-admin-module)
8. [Hospital and Room Management](#8-hospital-and-room-management)
9. [Emergency and Ambulance Management](#9-emergency-and-ambulance-management)
10. [AI Healthcare Chatbot](#10-ai-healthcare-chatbot)
11. [Payment Integration](#11-payment-integration)
12. [Notification System](#12-notification-system)
13. [Functional Requirements](#13-functional-requirements)
14. [Non-Functional Requirements](#14-non-functional-requirements)
15. [Authentication and Security](#15-authentication-and-security)
16. [Database Design](#16-database-design)
17. [System Architecture](#17-system-architecture)
18. [API Requirements](#18-api-requirements)
19. [UI/UX Requirements](#19-uiux-requirements)
20. [Main Application Workflows](#20-main-application-workflows)
21. [Project Development Phases](#21-project-development-phases)
22. [Testing Requirements](#22-testing-requirements)
23. [Future Enhancements](#23-future-enhancements)
24. [Project Deliverables](#24-project-deliverables)
25. [Acceptance Criteria](#25-acceptance-criteria)

---

## 1. Project Introduction

### 1.1 Project Name
**SwiftMed – Smart Healthcare and Medical Emergency**

### 1.2 Project Overview
SwiftMed is a web-based smart healthcare platform designed to connect patients, doctors, hospitals, department administrators, and super administrators through a unified digital ecosystem. Built with React.js, Node.js, Express.js, and MongoDB (Mongoose), the platform streamlines doctor discovery, appointment scheduling, digital medical records, prescription management, hospital room/bed tracking, online payments via Razorpay, emergency ambulance coordination, and bilingual (Kannada and English) AI chatbot assistance.

The platform provides dedicated, role-isolated interfaces and authentication flows for four core user groups:
1. **Patients**
2. **Doctors**
3. **Department Admins**
4. **Super Admin**

### 1.3 Background
Access to timely, reliable healthcare remains unevenly distributed, particularly across rural, semi-urban, and underserved communities. Patients frequently face fragmented hospital information, uncertainty about doctor availability, long travel times only to discover an absence of specialists or available beds, manual paper-based prescriptions, and delayed emergency coordination. At the same time, hospitals and medical departments struggle with decentralized scheduling, manual room allotment tracking, and limited digital communication channels with patients and guardians.

### 1.4 Problem Statement
Residents in rural and underserved regions lack a centralized, accessible digital platform to:
- Discover verified nearby hospitals, departments, and specialist doctors with real-time availability.
- Book, reschedule, or pay for consultations transparently online.
- Maintain accessible digital medical histories and prescriptions.
- Request emergency medical assistance with accurate location sharing and guardian alerts.
- Obtain basic healthcare guidance in local languages (such as Kannada alongside English).

Simultaneously, hospital departments need autonomous operational control over their own doctors, schedules, and beds without exposing other departments' data, while platform-level governance requires global oversight.

### 1.5 Proposed Solution
SwiftMed addresses these challenges by providing:
- A **Public Healthcare Portal** for discovering hospitals, departments, doctors, and emergency services without mandatory login.
- A **Patient Portal** for end-to-end appointment booking, Razorpay payments, medical records, digital prescriptions, room requests, and emergency/ambulance tracking.
- A **Doctor Portal** for schedule/leave management, consultation documentation, digital prescription generation, and billing.
- A **Department-Scoped Admin Portal** where each department administrator manages only their assigned department's doctors, appointments, rooms/beds, and emergency requests.
- A **Super Admin Portal** for platform-wide governance across hospitals, departments, administrators, payments, analytics, and audit logs.
- A **Bilingual AI Healthcare Chatbot** supporting text and voice input in Kannada and English, strictly bounded by medical safety guardrails.

### 1.6 Project Objectives
1. **Improve Healthcare Accessibility:** Enable rural and underserved populations to locate hospitals, departments, and doctors quickly.
2. **Digitize Clinical Workflows:** Replace paper-based appointment slips and prescriptions with structured digital records.
3. **Enforce Strict Role & Department Isolation:** Guarantee that every operation is authenticated via JWT and authorized on the backend by role and assigned department.
4. **Streamline Emergency Coordination:** Provide rapid GPS/manual-location emergency requests, guardian notifications, ambulance tracking, and direct `112` calling access.
5. **Ensure Transparent Payments:** Integrate Razorpay with server-side signature verification and webhook validation.
6. **Provide Safe Multilingual Guidance:** Deliver an AI chatbot in Kannada and English for navigation, general information, and emergency routing without diagnosing or prescribing.

### 1.7 Project Scope
#### In-Scope (Planned Implementation)
- Public website (Home, About, Hospitals, Departments, Doctors, Emergency Assistance, Contact, Auth).
- Four role-based portals (Patient, Doctor, Department Admin, Super Admin) with JWT + bcrypt authentication.
- Hospital, department, and room/bed inventory and allotment request workflows.
- Emergency and ambulance request lifecycle with status tracking and `112` dialer link.
- Bilingual AI chatbot (Kannada & English, text & voice input).
- Razorpay payment integration with refunds and digital receipts.
- Email/SMS notification triggers.
- MongoDB database schema, RESTful APIs, and Google Stitch-based UI/UX.

#### Out-of-Scope (Deferred to Future Enhancements)
- Native iOS/Android mobile applications.
- Live WebRTC video/telemedicine consultations.
- Direct integration with government health registries (e.g., ABDM) or third-party external EMR systems.
- Automated diagnostic AI or clinical decision support.

#### Assumptions & Dependencies
- Users have internet access via a modern desktop or mobile web browser.
- External service accounts and API keys are available for Razorpay, Google Maps API (or equivalent geocoding/mapping provider), an AI LLM/speech API, and an Email/SMS gateway.
- Emergency dispatch relies on hospital/admin operational readiness; SwiftMed facilitates digital coordination and does not replace official emergency services (`112`).

### 1.8 Target Users
- **Patients & Guardians:** Individuals in rural, semi-urban, and urban areas seeking consultations, hospital beds, or emergency assistance.
- **Doctors:** Medical practitioners managing outpatient schedules, consultations, and digital prescriptions.
- **Department Administrators:** Operational leads responsible for a specific medical department within a hospital.
- **Super Administrators:** Platform owners/system administrators overseeing all hospitals, departments, users, and compliance.

---

## 2. User Roles and Permissions

SwiftMed implements **Role-Based Access Control (RBAC)** combined with **Department-Based Access Control (DBAC)**.

### 2.1 Role Descriptions

1. **Patient**
   - Registers and manages their personal profile, guardian contact details, and medical history.
   - Searches hospitals, departments, and doctors; books, reschedules, or cancels appointments.
   - Views consultation records, digital prescriptions, and bills; completes payments via Razorpay.
   - Requests room allotments (subject to admin approval) and submits emergency/ambulance requests.
   - Interacts with the AI healthcare chatbot.

2. **Doctor**
   - Manages their professional profile (qualifications, specialization, consultation fees, hospital/department affiliation).
   - Configures working days, timings, breaks, and holidays.
   - Views assigned appointments, accesses patient medical history for scheduled consultations, records diagnosis/observations, generates digital prescriptions, and initiates consultation billing.
   - Cancels or reschedules appointments when necessary and receives appointment notifications.

3. **Department Admin**
   - Assigned to **one specific department** (e.g., Cardiology, Pediatrics, Orthopedics) within a hospital.
   - Manages doctors (add, view, edit, activate/deactivate, delete) strictly within their assigned department.
   - Manages appointments, rooms/beds, room allotment requests, emergency requests, and ambulance requests belonging **only** to their assigned department.
   - Cannot view, modify, or access data belonging to other departments or platform-wide settings.

4. **Super Admin**
   - Holds **platform-wide administrative authority** across all hospitals, departments, users, and configurations.
   - Creates and manages hospitals and departments; creates, assigns, reassigns, and deactivates Department Admins.
   - Views and manages all doctors, patients, appointments, rooms/beds, emergency/ambulance requests, and payments.
   - Accesses global analytics, platform settings, and immutable audit logs.

### 2.2 Department Admin vs. Super Admin

| Dimension | Department Admin | Super Admin |
| :--- | :--- | :--- |
| **Operational Scope** | Restricted to a single assigned department | Platform-wide across all hospitals and departments |
| **Department Management** | Cannot create or delete departments | Creates, edits, activates, and archives departments |
| **Admin Management** | Cannot create or manage other admins | Creates, assigns, reassigns, and deactivates Department Admins |
| **Doctor Management** | CRUD & activate/deactivate doctors in **own department only** | Full visibility and management across **all departments** |
| **Hospital Management** | Views assigned hospital/department context | Registers, edits, and manages **all hospitals** |
| **Room & Bed Allotment** | Approves/rejects room requests for **own department** | Views and manages rooms/beds across **all hospitals** |
| **Payments & Analytics** | No global financial/analytics access | Full access to payment logs, revenue reports, and analytics |
| **Platform Settings & Audit Logs** | No access | Full access to system configuration and audit trails |

### 2.3 Permissions Matrix

| Capability / Resource | Patient | Doctor | Department Admin | Super Admin |
| :--- | :---: | :---: | :---: | :---: |
| View Public Pages & Search | Yes | Yes | Yes | Yes |
| Manage Own Profile | Yes | Yes | Yes | Yes |
| Book / Cancel Own Appointments | Yes | No | No | No |
| Manage Own Availability & Consultations | No | Yes | No | No |
| Generate Digital Prescriptions | No | Yes (Own Patients) | No | No |
| CRUD Doctors | No | No | Yes (Own Dept Only) | Yes (All) |
| Manage Appointments | Own Only | Own Only | Own Dept Only | All |
| Manage Departments & Dept Admins | No | No | No | Yes |
| Manage Hospitals | No | No | No | Yes |
| Approve Room Allotment Requests | No | No | Yes (Own Dept Only) | Yes (All) |
| Trigger Emergency / Ambulance Request | Yes | No | No | No |
| Assign / Update Ambulance Status | No | No | Yes (Own Dept Only) | Yes (All) |
| Pay Bills via Razorpay | Yes | No | No | No |
| Monitor All Payments & Refunds | Own Only | Own Consultations | No | Yes |
| View Platform Audit Logs & Settings | No | No | No | Yes |

---

## 3. Public Website Requirements

The public website is accessible without authentication to ensure rural and first-time users can immediately find care or emergency help.

### 3.1 Home Page
- Clear value proposition highlighting rural healthcare access and emergency readiness.
- Prominent **Emergency Assistance** CTA button (Emergency Red `#DC2626`) and direct `112` call link.
- Quick search bar for finding **Doctors**, **Hospitals**, or **Medical Departments** by name, specialty, or location.
- Overview of key platform features (Appointments, Digital Prescriptions, Room Availability, AI Chatbot).
- Direct entry points for **Login** and **Register** (Patient/Doctor) plus floating AI Chatbot widget.

### 3.2 About Page
- Mission statement focused on bridging urban-rural healthcare gaps.
- Explanation of how SwiftMed connects patients, doctors, and hospitals.
- Trust indicators, data privacy commitment, and emergency service disclaimer.

### 3.3 Find Hospitals
- Searchable, filterable directory of registered hospitals.
- Filters: City/District/Taluk, Medical Department available, Emergency Bed/ICU availability, and distance (via Google Maps API).
- List and map-view toggle showing hospital name, address, contact number, and available facilities.

### 3.4 Hospital Details
- Complete hospital profile: name, full address, interactive map pin, phone/email contacts, and operating hours.
- List of active medical departments and available doctors with links to their profiles.
- Hospital facilities (e.g., 24/7 Emergency, Pharmacy, Diagnostic Lab, Ambulance Service).
- Summary of room categories and real-time bed availability indicators.

### 3.5 Medical Departments
- Directory of all active medical departments (e.g., General Medicine, Cardiology, Pediatrics, Gynecology, Orthopedics, Neurology, Emergency Medicine).
- Description of each department, common conditions treated, and count of available doctors/hospitals.

### 3.6 Find Doctors
- Searchable directory of verified, active doctors.
- Filters: Specialization/Department, Hospital, Location, Consultation Fee range, Availability (Today / Specific Date), and Gender.
- Cards displaying doctor photo, name, qualification, specialization, hospital, experience, fee, and "Book Appointment" CTA.

### 3.7 Doctor Profiles
- Detailed view: Full name, qualifications (MBBS, MD, etc.), registration/license reference, specialization, years of experience, languages spoken, hospital & department affiliation, consultation fee, and weekly availability schedule.
- Direct "Book Appointment" button (prompts login/registration if unauthenticated).

### 3.8 Appointment Booking (Public Entry)
- Public visitors can select a doctor, date, and available time slot.
- Completing the booking requires authenticating as a Patient (seamless redirect to Login/Register and back to confirmation).

### 3.9 Emergency Assistance
- Dedicated public emergency page accessible from the top navigation bar and hero banner.
- Prominent **Call 112 (India National Emergency Number)** button (`tel:112`).
- Clear disclaimer stating that submitting an online request does not guarantee dispatch and must not delay calling `112`.
- Emergency request form (supports guest/unauthenticated or logged-in submission with patient name, phone, guardian phone, emergency description, GPS location auto-detect, or manual address entry).

### 3.10 Contact Page
- Support contact details (email, helpline, office address).
- Inquiry/feedback submission form for patients, hospitals, or partners.

### 3.11 Login and Registration
- Unified or role-tabbed entry points for:
  - **Patient Registration & Login**
  - **Doctor Registration & Login**
  - **Department Admin Login** (no public self-registration; accounts provisioned by Super Admin)
  - **Super Admin Login** (restricted, no public self-registration)

---

## 4. Patient Module

### 4.1 Patient Registration and Login
- Registration with full name, email, phone number, password (hashed via bcrypt), date of birth, gender, and address.
- Login via email/phone and password, returning a signed JWT token.

### 4.2 Patient Profile Management
- View and edit personal contact details, address, blood group, and profile photo.
- Password change functionality requiring current password verification.

### 4.3 Personal and Guardian Information
- Dedicated section for emergency/guardian contact: Guardian Name, Relationship, Primary Phone, Alternate Phone, and Address.
- Guardian details are automatically linked to emergency requests for instant alerts.

### 4.4 Medical History
- Patient-maintained and doctor-updated medical history: chronic conditions (diabetes, hypertension, asthma), known allergies, past surgeries, ongoing medications, and family medical history.

### 4.5 Doctor Search & 4.6 Hospital Search
- Integrated dashboard search for doctors and hospitals with saved/recent search convenience and location-based sorting via Google Maps API.

### 4.7 Appointment Booking
- Select hospital/department/doctor, choose an available date and time slot (filtered against doctor's working hours, breaks, holidays, and already booked slots).
- Enter reason for visit / symptoms summary.
- Receive immediate booking reference and proceed to payment or pay-at-confirmation per hospital policy.

### 4.8 Appointment Cancellation and Rescheduling
- Cancel upcoming appointments with a reason; triggers refund rules if already paid (see Section 11).
- Reschedule to another open slot of the same doctor within allowed time windows.

### 4.9 Appointment History
- Chronological list of Upcoming, Completed, Cancelled, and No-Show appointments with filters and status badges.

### 4.10 Medical Records
- View consultation summaries, uploaded lab reports/documents, and historical visit notes.
- Ability to upload prior diagnostic reports (PDF/images) for doctor review.

### 4.11 Digital Prescriptions
- View and download/print structured digital prescriptions generated by doctors, including medicine name, dosage, frequency, duration, instructions, and doctor signature/registration metadata.

### 4.12 Billing and Payments
- View itemized consultation bills, pending dues, and paid invoices.
- Initiate Razorpay checkout, view transaction history, and download digital receipts.

### 4.13 Notifications
- In-app notification center plus Email/SMS alerts for appointment confirmations, reminders, reschedules, cancellations, prescription readiness, payment receipts, and emergency updates.

### 4.14 Ambulance Requests & 4.15 Emergency Tracking
- One-click emergency modal/page pre-filled with patient and guardian details.
- GPS location capture with manual address fallback.
- Live status tracker showing progression (`Requested` → `Admin Notified` → `Ambulance Assigned` → `On the Way` → `Patient Picked Up` → `Completed` / `Cancelled`) and assigned ambulance/driver contact details.

### 4.16 AI Chatbot Access
- Persistent floating chatbot button inside the patient dashboard with context-aware quick actions (e.g., view upcoming appointments, explain prescription terms, find nearby hospitals).

---

## 5. Doctor Module

### 5.1 Doctor Registration and Login
- Doctor registration (subject to verification/activation by Department Admin or Super Admin before appearing publicly) and secure JWT login.

### 5.2 Doctor Profile Management
- Manage bio, profile photo, languages spoken, and contact details.

### 5.3 Qualifications and Specialization
- Record medical degrees (e.g., MBBS, MD, MS), medical council registration number, primary specialization, and years of experience.

### 5.4 Hospital and Department Information
- Display assigned hospital and department (linked by Department Admin / Super Admin; read-only for the doctor to prevent unauthorized department switching).

### 5.5 Consultation Fees
- Configure standard consultation fee (and follow-up fee if applicable) in INR, used automatically during appointment billing.

### 5.6 Availability Management, Working Days, Timings, Breaks, and Holidays
- Define weekly working days (e.g., Mon–Sat) and shift timings (e.g., 09:00–13:00, 16:00–20:00) with slot duration (e.g., 15 or 20 minutes).
- Configure daily recurring breaks (e.g., lunch 13:00–14:00).
- Mark specific dates or date ranges as holidays/leave; existing conflicting appointments trigger rescheduling/notification alerts.

### 5.7 Appointment Management
- View today's queue, upcoming appointments, and past appointments with patient names, slot times, and visit reasons.
- Mark appointments as `In Progress`, `Completed`, or `No-Show`.

### 5.8 Patient Details and Medical History
- View patient demographics, guardian contact, allergies, chronic conditions, and prior uploaded medical records for scheduled patients.

### 5.9 Consultation Records, Diagnosis, and Observations
- Record structured clinical notes: chief complaints, vital signs (BP, temperature, pulse, SpO2), clinical observations, and provisional/final diagnosis.

### 5.10 Digital Prescription Generation
- Create structured digital prescriptions linked to the consultation: add multiple medications (drug name, dosage, frequency, timing—before/after food, duration), diagnostic tests advised, and follow-up date.
- Submitting locks the prescription and makes it immediately available in the patient's portal.

### 5.11 Consultation Billing
- Review or finalize consultation charges (base consultation fee + any additional procedure charges) to generate a payable bill for the patient.

### 5.12 Appointment Cancellation and Rescheduling
- Cancel or propose rescheduling for an appointment in case of clinical emergencies or unforeseen unavailability, automatically notifying the patient.

### 5.13 Notifications
- Receive real-time alerts for new bookings, patient cancellations, reschedules, and admin announcements.

---

## 6. Department Admin Module

Each medical department must have its own dedicated Department Administrator.

### 6.1 Secure Department Admin Login
- Authenticated via JWT with `role: "department_admin"` and an immutable `assignedDepartmentId` claim/database binding.

### 6.2 Department Selection and Verification
- Upon login, the system verifies the admin's assigned department and hospital. If an admin is inactive or unassigned, access is denied.
- The UI displays the verified department name and hospital banner at all times.

### 6.3 Department Dashboard
- Key metrics scoped strictly to the assigned department: active doctors count, today's appointments, pending room allotment requests, available department beds, and active emergency/ambulance requests.

### 6.4 Doctor Management (Department-Scoped)
- **Add Doctors:** Register new doctors directly into the admin's assigned department.
- **View Doctors:** List and search all doctors within the assigned department.
- **Edit Doctor Information:** Update doctor profile details, qualifications, consultation fee, and schedule parameters.
- **Activate and Deactivate Doctors:** Toggle doctor active status (controls visibility on public search and ability to accept bookings).
- **Delete Doctors:** Soft-delete or remove doctors from the department (preserving historical consultation/prescription integrity).

### 6.5 Manage Department Appointments
- View all appointments booked with doctors in the assigned department.
- Assist with rescheduling, status updates, or resolving scheduling conflicts.

### 6.6 Manage Department Rooms and Beds
- View and update room/bed inventory allocated to the department across supported categories (General ward, Private room, Semi-private room, ICU, Emergency beds).
- Track total, occupied, and available beds.

### 6.7 Manage Room Allotment Requests
- Review incoming room allotment requests for patients in the department.
- Approve (confirming bed assignment and decrementing available count) or Reject (with reason) requests.

### 6.8 Monitor Emergency Requests & 6.9 Monitor Ambulance Requests
- Real-time queue of emergency requests routed to or relevant to the department.
- Update emergency statuses (`Admin Notified`, etc.), assign available ambulances, and track dispatch progress until completion.

### 6.10 Department Notifications
- Receive alerts for new emergency requests, room allotment requests, and doctor onboarding/schedule changes within the department.

> [!IMPORTANT]
> **STRICT ACCESS CONTROL REQUIREMENT:**
> A Department Admin must **only** manage doctors, appointments, rooms, and requests belonging to their assigned department. The backend API must verify `req.user.role === 'department_admin'` **and** validate that the target resource's `departmentId` matches `req.user.departmentId` on every protected read, create, update, and delete operation. Any cross-department access attempt must return `HTTP 403 Forbidden` and be recorded in `AuditLogs`.

---

## 7. Super Admin Module

The Super Admin holds platform-wide management permissions across all hospitals, departments, users, finances, and system configurations.

### 7.1 Secure Super Admin Login
- Dedicated authenticated login with `role: "super_admin"` (account provisioned securely via seed/environment setup; no public registration).

### 7.2 Global Dashboard
- Platform-wide KPIs: total hospitals, total departments, active doctors, registered patients, daily/monthly appointments, bed occupancy rates, active emergency requests, and total Razorpay transaction volume.

### 7.3 Create and Manage Departments
- Create new medical departments (e.g., Cardiology, Pediatrics, Orthopedics) with descriptions, icons, and hospital associations.
- Edit, activate, or deactivate departments globally.

### 7.4 Create, Assign, Reassign, and Deactivate Department Administrators
- Create Department Admin accounts with unique credentials.
- Assign a Department Admin to a specific hospital and department.
- Reassign an admin to a different department or deactivate/suspend an admin account when staffing changes occur (recorded in audit logs).

### 7.5 Manage All Hospitals
- Register new hospitals, update hospital details/facilities/coordinates, and activate or deactivate hospital listings.

### 7.6 Manage All Doctors & 7.7 Manage All Patients
- Global directory of all doctors and patients across the platform.
- Verify/approve newly registered doctors, activate/deactivate accounts, or inspect profiles.

### 7.8 Monitor Appointments
- Platform-wide appointment monitor with filters by hospital, department, doctor, date range, and status.

### 7.9 Manage Rooms and Beds
- Global overview of room categories and bed availability across all hospitals and departments, with ability to configure or override capacities.

### 7.10 Monitor Emergency Requests & 7.11 Manage Ambulance Requests
- Platform-wide live monitor of all emergency requests and ambulance fleet records (add/edit ambulances, assign drivers, oversee dispatch SLAs).

### 7.12 Monitor Payments
- View all Razorpay transactions, filter by status (`Pending`, `Successful`, `Failed`, `Refunded`), inspect webhook logs, and oversee refund processing.

### 7.13 Reports and Analytics
- Exportable/visual reports on appointment trends, department utilization, bed occupancy, emergency response times, and payment revenue.

### 7.14 Platform Settings
- Configure global parameters: appointment cancellation/refund window rules, default slot durations, notification templates, chatbot system toggles, and maintenance mode.

### 7.15 Audit Logs
- Immutable, searchable log of sensitive actions (logins, failed auth attempts, role/department changes, doctor deletions, room approvals, payment refunds, cross-department access denials).

---

## 8. Hospital and Room Management

### 8.1 Hospital Registration and Profile Data
Each hospital record managed in SwiftMed includes:
- **Hospital Name and Address:** Full street address, taluk/city, district, state, PIN code, and latitude/longitude coordinates for map display.
- **Contact Information:** Primary phone, emergency desk phone, official email, and website.
- **Hospital Departments:** Linked list of active medical departments operating within the hospital.
- **Available Doctors:** Aggregated list of active doctors affiliated with the hospital's departments.
- **Hospital Facilities:** Structured tags (e.g., 24/7 Emergency, ICU, NICU, Blood Bank, Diagnostic Lab, Pharmacy, Ambulance Fleet, Wheelchair Access).

### 8.2 Room Categories
Rooms and beds are categorized into five standard types:
1. **General Ward**
2. **Semi-Private Room**
3. **Private Room**
4. **ICU (Intensive Care Unit)**
5. **Emergency Beds**

### 8.3 Capacity and Availability Tracking
For each hospital, department, and room category, the system tracks:
- **Total Rooms and Beds:** Maximum configured capacity.
- **Occupied Rooms and Beds:** Currently allotted and occupied units.
- **Available Rooms and Beds:** Computed as `Total - Occupied` (never negative).

### 8.4 Room Allotment Requests and Admin Confirmation
- Patients (or doctors on behalf of patients) can submit a **Room Allotment Request** specifying the hospital, department, preferred room category, admission reason, and urgency.
- Request initial status is `Pending`.
- **Mandatory Confirmation Rule:** **A room or bed must NOT be considered confirmed until an authorized Department Admin (for that department) or Super Admin explicitly approves the allotment.**
- Upon approval:
  - Room request status updates to `Approved` and a specific room/bed identifier is assigned.
  - Occupied count increments by 1 and available count decrements by 1 atomically.
  - Patient receives confirmation notification.
- Upon discharge or cancellation, the admin marks the bed as released, restoring available capacity.

---

## 9. Emergency and Ambulance Management

### 9.1 Emergency Entry Points
- A high-visibility **Emergency** button (Emergency Red `#DC2626`) is persistently accessible on both the **Public Website** (header/hero) and the **Patient Dashboard**.

### 9.2 Mandatory Disclaimer and Direct `112` Option
> [!CAUTION]
> **EMERGENCY DISCLAIMER:**
> SwiftMed must prominently display a direct click-to-call button for **India's National Emergency Number: `112`** (`tel:112`). The interface must clearly state: *"Submitting an emergency request through SwiftMed does not guarantee immediate ambulance dispatch and must NOT delay contacting emergency services (`112`) directly."*

### 9.3 Emergency Request Data Capture
- **Patient Information:** Name, age, gender, phone number, blood group (auto-filled if logged in; manual entry if public/guest).
- **Emergency Description:** Type of emergency (e.g., Cardiac, Trauma/Accident, Respiratory, Obstetric, Other) and brief description.
- **Location Capture:**
  - **GPS Location Permission:** Requests browser geolocation (`navigator.geolocation`) to capture exact latitude/longitude and reverse-geocode address via Google Maps API.
  - **Manual Location Entry:** If GPS permission is denied or unavailable, provides manual address/landmark input fields.
- **Guardian Contact Information:** Guardian name and mobile number (auto-filled from patient profile if available).

### 9.4 Emergency Workflow, Notifications, and Tracking
1. **Request Submission:** Creates an `EmergencyRequest` record with status `Requested`.
2. **Admin Notifications:** Immediately alerts the relevant Department Admin(s) / Hospital Emergency Desk and Super Admin via dashboard alert, Email, and SMS.
3. **Guardian Notifications:** Sends an automated SMS/Email alert to the patient's guardian with the request reference, timestamp, and location.
4. **Ambulance Assignment:** Authorized admin selects an available ambulance (vehicle number, driver name, driver phone) and assigns it to the request.
5. **Live Tracking & Status Updates:** Patient and guardian can view real-time status progression on the Emergency Tracking screen.

### 9.5 Emergency Request Status Lifecycle

| Status | Description | Triggered By |
| :--- | :--- | :--- |
| **Requested** | Emergency request submitted by patient/guest with location | Patient / Public User |
| **Admin Notified** | System confirms alert delivery to hospital/department admin | System / Admin Acknowledgment |
| **Ambulance Assigned** | Specific ambulance and driver assigned to the emergency | Department Admin / Super Admin |
| **On the Way** | Ambulance has departed toward the patient's location | Admin / Driver Update |
| **Patient Picked Up** | Patient is onboard and en route to the hospital | Admin / Driver Update |
| **Completed** | Patient handed over to hospital emergency care | Department Admin / Super Admin |
| **Cancelled** | Request cancelled by patient or admin with documented reason | Patient / Admin |

---

## 10. AI Healthcare Chatbot

### 10.1 Interface and Input Modes
- **Floating Chatbot Widget:** Accessible from the bottom-right corner across the public website and patient dashboard.
- **Text-Based Conversation:** Clean chat thread with message timestamps, typing indicators, and structured response cards.
- **Voice Input:** Microphone button using Web Speech API / speech-to-text integration supporting spoken queries in **English** and **Kannada**.

### 10.2 Language Support
- Full bilingual support for **English** and **Kannada (ಕನ್ನಡ)** with an instant language toggle in the chat header.

### 10.3 Welcome Message and Quick Reply Buttons
Upon opening, the chatbot greets the user in their selected language and presents quick-reply action chips:
- **Find Doctors** (filters by specialty/location and links to doctor profiles)
- **Nearby Hospitals** (queries hospitals near user's location)
- **Appointment Assistance** (guides booking, viewing, or cancelling appointments)
- **General Symptom Information** (provides high-level educational info on common symptoms)
- **Prescription Explanation** (explains general purpose/usage terms of medicines from a user's query or digital prescription in plain language)
- **Medicine Reminders** (helps set/view reminder schedules in the patient portal)
- **Emergency Assistance** (surfaces `112` direct call and opens the Emergency Request form)
- **Connect to a Healthcare Professional** (routes user to book a doctor consultation or hospital contact)

### 10.4 Strict Medical Safety Guardrails
> [!WARNING]
> **CLINICAL SAFETY BOUNDARIES:**
> 1. The AI Chatbot **MUST NOT** diagnose medical conditions or diseases.
> 2. The AI Chatbot **MUST NOT** prescribe medications or suggest specific dosages.
> 3. The AI Chatbot **MUST NOT** recommend changing, stopping, or substituting any doctor-prescribed treatment.
> 4. Every health-related response must include a brief educational disclaimer advising consultation with a qualified doctor.
> 5. If the user describes red-flag emergency symptoms (e.g., chest pain, severe bleeding, unconsciousness, breathing difficulty), the chatbot **MUST immediately** prioritize emergency guidance: display the `Call 112` action and link to the SwiftMed Emergency Request form.

---

## 11. Payment Integration

SwiftMed integrates **Razorpay** as the payment gateway for consultation fees and related hospital charges.

### 11.1 Payment Workflow
1. **Consultation Fee Calculation:** System calculates total payable amount from the doctor's configured consultation fee (plus any applicable hospital/platform charges, clearly itemized).
2. **Payment Initiation:** Backend calls Razorpay Orders API to create a `razorpay_order_id` and records a `Payment` document with status `Pending`.
3. **Checkout Execution:** Frontend opens the Razorpay Checkout modal using the public key and `razorpay_order_id`.
4. **Server-Side Payment Signature Verification:** Upon checkout completion, frontend sends `razorpay_payment_id`, `razorpay_order_id`, and `razorpay_signature` to the backend. The backend computes `HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)` and verifies an exact match before marking the payment `Successful`.
5. **Webhook Validation:** Backend exposes a dedicated Razorpay webhook endpoint validating `X-Razorpay-Signature` to handle asynchronous events (`payment.captured`, `payment.failed`, `refund.processed`), ensuring reliability even if the user closes the browser mid-flow.
6. **Payment Confirmation & Digital Receipts:** Once verified, the appointment/bill is marked paid, a downloadable/printable **Digital Receipt** (with transaction ID, date, patient, doctor, and amount) is generated, and confirmation notifications are sent.

### 11.2 Transaction History & Refund Handling
- Patients can view full transaction history and download receipts from Billing & Payments.
- **Cancellation-Related Payment Handling:**
  - If a patient cancels a paid appointment within the platform's eligible refund window (configurable by Super Admin, e.g., ≥ 4 hours before slot), or if a doctor/admin cancels an appointment, a refund is initiated via the Razorpay Refunds API.
  - Refund status transitions to `Refunded` upon Razorpay confirmation/webhook.

### 11.3 Payment Statuses
- `Pending`
- `Successful`
- `Failed`
- `Refunded`

---

## 12. Notification System

SwiftMed delivers timely multi-channel notifications (**In-App**, **Email**, and **SMS**) for critical clinical and operational events:

| Event Trigger | Recipients | Channels | Key Content |
| :--- | :--- | :--- | :--- |
| **Appointment Confirmation** | Patient | In-App, Email, SMS | Doctor name, hospital, date/time slot, booking ID |
| **Appointment Reminders** | Patient | In-App, Email, SMS | Reminder 24h and 2h prior to scheduled slot |
| **Appointment Cancellation** | Patient, Doctor | In-App, Email, SMS | Cancellation reason, refund status (if applicable) |
| **Appointment Rescheduling** | Patient, Doctor | In-App, Email, SMS | Old vs. new date/time slot |
| **Doctor Appointment Notification** | Doctor | In-App, Email | New booking alert or patient cancellation |
| **Emergency Request Notification** | Dept Admin, Super Admin | In-App, Email, SMS | Patient name, location/coordinates, emergency type |
| **Guardian Emergency Notification** | Patient's Guardian | SMS, Email | Alert that emergency request was raised + tracking link |
| **Ambulance Status Updates** | Patient, Guardian | In-App, SMS | Assigned vehicle/driver + status changes (`On the Way`, etc.) |
| **Prescription Availability** | Patient | In-App, Email, SMS | Notification that digital prescription is ready to view/download |
| **Payment Confirmation** | Patient | In-App, Email | Amount paid, Razorpay transaction ID, digital receipt link |

---

## 13. Functional Requirements

### 13.1 Public Website (`FR-PUB`)
- **FR-PUB-01:** The system shall display a public home page with search for hospitals, departments, and doctors, plus an Emergency CTA and `112` dial link.
- **FR-PUB-02:** The system shall allow unauthenticated users to browse and filter hospitals by location, department, and facilities.
- **FR-PUB-03:** The system shall display detailed hospital pages including departments, doctors, facilities, map location, and room category availability.
- **FR-PUB-04:** The system shall allow unauthenticated users to browse medical departments and search/filter active doctors.
- **FR-PUB-05:** The system shall display doctor profiles with qualifications, fees, hospital/department, and available time slots.
- **FR-PUB-06:** The system shall provide a public Emergency Assistance page with `112` direct call, disclaimer, and emergency request submission.
- **FR-PUB-07:** The system shall provide About, Contact, Login, and Registration pages.

### 13.2 Patient Module (`FR-PAT`)
- **FR-PAT-01:** Patients shall be able to register, log in, and manage their personal profile and password.
- **FR-PAT-02:** Patients shall be able to store and update guardian/emergency contact information.
- **FR-PAT-03:** Patients shall be able to record and view their medical history (allergies, chronic conditions, past surgeries).
- **FR-PAT-04:** Patients shall be able to search doctors and hospitals and book available appointment slots.
- **FR-PAT-05:** Patients shall be able to cancel or reschedule upcoming appointments per platform rules.
- **FR-PAT-06:** Patients shall be able to view appointment history, consultation records, and upload medical reports.
- **FR-PAT-07:** Patients shall be able to view and download digital prescriptions generated by doctors.
- **FR-PAT-08:** Patients shall be able to view bills, pay via Razorpay, and download digital receipts.
- **FR-PAT-09:** Patients shall be able to submit room allotment requests (pending admin confirmation).
- **FR-PAT-10:** Patients shall be able to submit emergency/ambulance requests and track live status updates.
- **FR-PAT-11:** Patients shall be able to access the AI Healthcare Chatbot and receive multi-channel notifications.

### 13.3 Doctor Module (`FR-DOC`)
- **FR-DOC-01:** Doctors shall be able to register (pending admin activation) and log in securely.
- **FR-DOC-02:** Doctors shall be able to manage their profile, qualifications, specialization, and consultation fees.
- **FR-DOC-03:** Doctors shall be able to view their assigned hospital and department (read-only).
- **FR-DOC-04:** Doctors shall be able to configure working days, shift timings, daily breaks, and holidays.
- **FR-DOC-05:** Doctors shall be able to view scheduled appointments and access the patient's medical history.
- **FR-DOC-06:** Doctors shall be able to record consultation notes, vitals, observations, and diagnoses.
- **FR-DOC-07:** Doctors shall be able to generate and finalize structured digital prescriptions.
- **FR-DOC-08:** Doctors shall be able to generate/finalize consultation bills.
- **FR-DOC-09:** Doctors shall be able to cancel or reschedule appointments with automatic patient notification.

### 13.4 Department Admin Module (`FR-DA`)
- **FR-DA-01:** Department Admins shall log in securely and have their assigned department verified on every session.
- **FR-DA-02:** Department Admins shall be able to add, view, edit, activate, deactivate, and delete doctors **strictly within their assigned department**.
- **FR-DA-03:** Department Admins shall be able to view and manage appointments **only for their assigned department**.
- **FR-DA-04:** Department Admins shall be able to manage room/bed counts and approve/reject room allotment requests **only for their assigned department**.
- **FR-DA-05:** Department Admins shall be able to monitor emergency requests, assign ambulances, and update dispatch statuses for their department.
- **FR-DA-06:** The backend shall reject any Department Admin request targeting another department's resources with `HTTP 403 Forbidden`.

### 13.5 Super Admin Module (`FR-SA`)
- **FR-SA-01:** Super Admins shall have access to a global dashboard with platform-wide metrics and analytics.
- **FR-SA-02:** Super Admins shall be able to create, edit, and manage hospitals and medical departments.
- **FR-SA-03:** Super Admins shall be able to create, assign, reassign, and deactivate Department Admins.
- **FR-SA-04:** Super Admins shall be able to view and manage all doctors, patients, appointments, rooms/beds, and emergency/ambulance requests.
- **FR-SA-05:** Super Admins shall be able to monitor all Razorpay payments, refunds, platform settings, and audit logs.

### 13.6 Hospital, Room, Emergency, Chatbot, Payment & Notifications (`FR-SYS`)
- **FR-SYS-01:** Room/bed allotment requests shall remain `Pending` until explicitly approved by an authorized admin; only approval decrements available bed counts.
- **FR-SYS-02:** Emergency requests shall capture GPS coordinates (with manual fallback), support all 7 lifecycle statuses, notify admins and guardians, and display `112` with the required disclaimer.
- **FR-SYS-03:** The AI Chatbot shall support text and voice in English and Kannada, provide quick replies, and enforce non-diagnostic/non-prescriptive safety guardrails.
- **FR-SYS-04:** All Razorpay payments shall undergo server-side HMAC-SHA256 signature verification and webhook validation.
- **FR-SYS-05:** The Notification Service shall dispatch In-App, Email, and SMS alerts for all defined clinical, billing, and emergency events.

---

## 14. Non-Functional Requirements

| Category | Requirement |
| :--- | :--- |
| **Security** | All traffic served over HTTPS/TLS; passwords hashed with `bcrypt` (cost factor ≥ 10); stateless JWT with expiration; strict RBAC and department-level authorization; Razorpay HMAC signature verification; rate limiting and Helmet security headers. |
| **Performance** | Public search and dashboard API responses < 500 ms under normal load; frontend initial page load < 3 seconds on standard 4G rural connections; database indexes on frequently queried fields (`departmentId`, `hospitalId`, `doctorId`, `patientId`, `appointmentDate`). |
| **Scalability** | Stateless Express.js REST APIs enabling horizontal scaling; MongoDB connection pooling and indexed queries to support growing hospital, doctor, and patient records. |
| **Reliability** | Idempotent payment webhook handling; atomic database updates for room/bed allotment and appointment slot locking to prevent double-booking; structured error handling without unhandled crashes. |
| **Usability** | Intuitive navigation tailored for users with varying digital literacy; clear Kannada/English labels in chatbot; prominent emergency actions; clear form validation messages. |
| **Accessibility** | Adherence to WCAG 2.1 Level AA guidelines: semantic HTML, ARIA labels, keyboard navigation, sufficient color contrast (Dark Navy `#172B4D` on White `#FFFFFF`), and readable typography. |
| **Responsive Design** | Mobile-first responsive layout adapting seamlessly across smartphones (360px+), tablets (768px+), and desktops (1280px+). |
| **Data Privacy** | Patient medical records, prescriptions, and guardian contacts accessible only to the owning patient, treating doctor, and authorized admins; sensitive fields excluded from public APIs and logs. |
| **Maintainability** | Modular MVC/service-layer backend architecture, reusable React components, consistent linting/formatting, and Git/GitHub version control with clear branching conventions. |
| **Availability** | Target 99.5% uptime for core appointment, emergency request, and public hospital/doctor lookup services, with graceful fallback when optional third-party APIs (e.g., AI chatbot or maps) experience latency. |

---

## 15. Authentication and Security

### 15.1 JWT Authentication
- Upon successful login, the Express.js backend issues a signed **JSON Web Token (JWT)** containing `userId`, `role`, and (for Department Admins) `departmentId` and `hospitalId`.
- Tokens have a defined expiration (e.g., `24h`) and are transmitted via `Authorization: Bearer <token>` headers (or `HttpOnly`, `Secure`, `SameSite=Strict` cookies).

### 15.2 Password Hashing (`bcrypt`)
- Plaintext passwords are never stored or logged.
- All user passwords are salted and hashed using `bcrypt` (minimum 10 salt rounds) prior to MongoDB persistence.

### 15.3 Role-Based & Department-Based Access Control (RBAC + DBAC)
- **Authentication Middleware (`authenticateJWT`):** Verifies token signature, expiration, and active user status in MongoDB.
- **Role Middleware (`authorizeRoles(...roles)`):** Ensures the authenticated user's role is permitted for the endpoint.
- **Department Guard Middleware (`verifyDepartmentScope`):** For Department Admins, verifies that the requested resource's `departmentId` (e.g., doctor's department, room's department, appointment's department) strictly equals `req.user.departmentId`. Cross-department requests return `403 Forbidden` and trigger an audit log entry.

### 15.4 Protected Routes (Frontend & Backend)
- React Router guards redirect unauthenticated or unauthorized users away from role-specific dashboards.
- Backend enforces all authorization independently (frontend route guards are UX only, never a security boundary).

### 15.5 Input Validation & Secure API Design
- Schema-based request validation (e.g., Joi or Zod / express-validator) on all `POST`, `PUT`, and `PATCH` endpoints.
- Sanitization against NoSQL injection (`express-mongo-sanitize`), XSS, and parameter pollution.
- CORS restricted to trusted frontend origins; rate limiting on `/auth/login`, `/auth/register`, and `/emergency` endpoints.

### 15.6 Audit Logs & Patient Data Privacy
- All critical mutations (login failures, admin assignments, doctor deletions, room approvals, emergency status changes, refunds, and `403` access violations) are written to `AuditLogs` with `actorId`, `actorRole`, `action`, `targetResource`, `ipAddress`, and `timestamp`.
- Patient medical history and prescriptions are never exposed in public endpoints.

---

## 16. Database Design

SwiftMed uses **MongoDB** with **Mongoose** ODM. Below are the 19 core collections and their key fields.

### 16.1 Collections Overview

| # | Collection | Purpose | Key Fields |
| :---: | :--- | :--- | :--- |
| 1 | `Users` | Central authentication & role identity | `_id`, `name`, `email`, `phone`, `passwordHash`, `role` (`patient`, `doctor`, `department_admin`, `super_admin`), `isActive`, `lastLoginAt`, `createdAt` |
| 2 | `Patients` | Patient profile, guardian & medical history | `_id`, `userId` (ref `Users`), `dob`, `gender`, `bloodGroup`, `address`, `guardian` (`name`, `relationship`, `phone`, `alternatePhone`), `medicalHistory` (`allergies[]`, `chronicConditions[]`, `surgeries[]`, `medications[]`) |
| 3 | `Doctors` | Doctor profile, schedule & affiliation | `_id`, `userId` (ref `Users`), `hospitalId` (ref `Hospitals`), `departmentId` (ref `Departments`), `qualifications[]`, `specialization`, `registrationNumber`, `experienceYears`, `consultationFee`, `languages[]`, `availability` (`workingDays[]`, `shifts[]`, `breaks[]`, `holidays[]`), `isVerified`, `isActive` |
| 4 | `Departments` | Medical departments | `_id`, `hospitalId` (ref `Hospitals`), `name`, `code`, `description`, `isActive`, `createdBy` (ref `Users`) |
| 5 | `DepartmentAdmins` | Maps Department Admins to departments | `_id`, `userId` (ref `Users`), `hospitalId` (ref `Hospitals`), `departmentId` (ref `Departments`), `assignedBy` (ref `Users`), `isActive`, `assignedAt` |
| 6 | `Hospitals` | Registered hospitals & facilities | `_id`, `name`, `address` (`street`, `city`, `district`, `state`, `pincode`), `location` (`lat`, `lng`), `contact` (`phone`, `emergencyPhone`, `email`), `facilities[]`, `departments[]` (ref `Departments`), `isActive` |
| 7 | `Appointments` | Patient-doctor appointment bookings | `_id`, `bookingCode`, `patientId` (ref `Patients`), `doctorId` (ref `Doctors`), `hospitalId` (ref `Hospitals`), `departmentId` (ref `Departments`), `appointmentDate`, `timeSlot`, `reason`, `status` (`Scheduled`, `In Progress`, `Completed`, `Cancelled`, `No-Show`), `cancellationReason`, `paymentStatus`, `createdAt` |
| 8 | `MedicalRecords` | Patient uploaded reports & clinical files | `_id`, `patientId` (ref `Patients`), `appointmentId` (ref `Appointments`, optional), `title`, `recordType`, `fileUrl`, `uploadedBy` (ref `Users`), `uploadedAt` |
| 9 | `Prescriptions` | Digital prescriptions by doctors | `_id`, `prescriptionNumber`, `consultationId` (ref `Consultations`), `appointmentId` (ref `Appointments`), `patientId` (ref `Patients`), `doctorId` (ref `Doctors`), `medications[]` (`name`, `dosage`, `frequency`, `timing`, `durationDays`, `instructions`), `testsAdvised[]`, `followUpDate`, `issuedAt` |
| 10 | `Consultations` | Clinical consultation notes & diagnosis | `_id`, `appointmentId` (ref `Appointments`), `patientId` (ref `Patients`), `doctorId` (ref `Doctors`), `vitals` (`bp`, `temp`, `pulse`, `spo2`), `chiefComplaints`, `observations`, `diagnosis`, `consultedAt` |
| 11 | `Bills` | Consultation & service billing records | `_id`, `billNumber`, `appointmentId` (ref `Appointments`), `patientId` (ref `Patients`), `doctorId` (ref `Doctors`), `hospitalId` (ref `Hospitals`), `lineItems[]` (`label`, `amount`), `totalAmount`, `status` (`Unpaid`, `Paid`, `Refunded`), `createdAt` |
| 12 | `Payments` | Razorpay payment & refund transactions | `_id`, `billId` (ref `Bills`), `patientId` (ref `Patients`), `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, `amount`, `currency` (`INR`), `status` (`Pending`, `Successful`, `Failed`, `Refunded`), `refundId`, `receiptNumber`, `paidAt` |
| 13 | `Rooms` | Hospital & department room/bed inventory | `_id`, `hospitalId` (ref `Hospitals`), `departmentId` (ref `Departments`), `category` (`General Ward`, `Semi-Private`, `Private`, `ICU`, `Emergency Bed`), `totalBeds`, `occupiedBeds`, `availableBeds`, `updatedAt` |
| 14 | `RoomRequests` | Room allotment requests & approvals | `_id`, `patientId` (ref `Patients`), `hospitalId` (ref `Hospitals`), `departmentId` (ref `Departments`), `roomCategory`, `reason`, `urgency`, `status` (`Pending`, `Approved`, `Rejected`, `Released`), `assignedBedNumber`, `reviewedBy` (ref `Users`), `reviewNote`, `requestedAt`, `reviewedAt` |
| 15 | `EmergencyRequests` | Emergency & ambulance requests | `_id`, `requestCode`, `patientId` (ref `Patients`, optional for guest), `patientSnapshot` (`name`, `phone`, `bloodGroup`), `guardianContact` (`name`, `phone`), `hospitalId` (ref `Hospitals`, optional), `departmentId` (ref `Departments`, optional), `emergencyType`, `description`, `location` (`lat`, `lng`, `manualAddress`, `isGps`), `ambulanceId` (ref `Ambulances`), `status` (`Requested`, `Admin Notified`, `Ambulance Assigned`, `On the Way`, `Patient Picked Up`, `Completed`, `Cancelled`), `createdAt`, `updatedAt` |
| 16 | `Ambulances` | Ambulance fleet & driver records | `_id`, `hospitalId` (ref `Hospitals`), `vehicleNumber`, `driverName`, `driverPhone`, `type` (`Basic`, `ALS/ICU`), `availabilityStatus` (`Available`, `Dispatched`, `Maintenance`) |
| 17 | `Notifications` | Multi-channel notification records | `_id`, `userId` (ref `Users`), `title`, `message`, `type`, `channels[]` (`in_app`, `email`, `sms`), `isRead`, `metadata`, `createdAt` |
| 18 | `ChatbotConversations` | AI chatbot sessions & message logs | `_id`, `sessionId`, `userId` (ref `Users`, optional), `language` (`en`, `kn`), `messages[]` (`sender`: `user`/`bot`, `text`, `inputMode`: `text`/`voice`, `timestamp`), `createdAt` |
| 19 | `AuditLogs` | Immutable security & admin audit trail | `_id`, `actorId` (ref `Users`), `actorRole`, `action`, `resourceType`, `resourceId`, `departmentId`, `outcome` (`Success`, `Denied`), `ipAddress`, `details`, `timestamp` |

### 16.2 Key Collection Relationships
- **One-to-One:** `Users` ↔ `Patients` / `Doctors` / `DepartmentAdmins` (each specialized profile references a unique `userId` in `Users`).
- **One-to-Many:**
  - `Hospitals` → `Departments`, `Rooms`, `Ambulances`, `Doctors`.
  - `Departments` → `Doctors`, `Rooms`, `RoomRequests`, `Appointments`.
  - `Patients` → `Appointments`, `MedicalRecords`, `Prescriptions`, `Bills`, `RoomRequests`, `EmergencyRequests`.
  - `Doctors` → `Appointments`, `Consultations`, `Prescriptions`.
- **Transactional Links:**
  - `Appointments` → `Consultations` → `Prescriptions` & `Bills` → `Payments`.
  - `EmergencyRequests` → `Ambulances` (optional until assigned).

---

## 17. System Architecture

### 17.1 Architecture Overview
SwiftMed follows a three-tier client-server architecture:
1. **Presentation Layer (React.js):** Single-Page Application (SPA) styled per Google Stitch UI/UX specifications, communicating over HTTPS via Axios/Fetch with JWT headers.
2. **Application & API Layer (Node.js + Express.js):** RESTful API server handling authentication, RBAC/DBAC middleware, business logic, Razorpay signature/webhook verification, notification orchestration, and external API proxying.
3. **Data Layer (MongoDB + Mongoose):** Document database storing all 19 collections with schema validation, references, and indexes.
4. **External Integrations:**
   - **Razorpay:** Order creation, checkout, signature verification, refunds, and webhooks.
   - **Google Maps API:** Hospital geolocation, distance calculation, and emergency reverse geocoding.
   - **AI Chatbot API:** Bilingual (English/Kannada) conversational NLP and voice transcription.
   - **Email/SMS Provider:** Transactional emails (e.g., Nodemailer/SendGrid) and SMS alerts (e.g., Twilio/MSG91) for appointments, guardians, and emergencies.

### 17.2 System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Tier (Browser)"]
        UI["React.js SPA\n(Public, Patient, Doctor, Dept Admin, Super Admin)"]
        ChatUI["Floating AI Chatbot\n(Text & Voice - EN/KN)"]
    end

    subgraph Server["Application Tier (Node.js + Express.js)"]
        API["REST API Gateway & Routers"]
        Auth["JWT Auth + RBAC + Dept Guard"]
        Biz["Domain Services\n(Appointments, Rooms, Emergency, Billing)"]
        Notif["Notification Dispatcher"]
    end

    subgraph Data["Data Tier"]
        Mongo[("MongoDB\n(Mongoose ODM - 19 Collections)")]
    end

    subgraph External["External Services"]
        Razorpay["Razorpay\n(Payments & Webhooks)"]
        Maps["Google Maps API\n(Geolocation & Places)"]
        AI["AI Chatbot API\n(LLM + Speech)"]
        Msg["Email / SMS Gateway"]
    end

    UI -->|HTTPS + JWT| API
    ChatUI -->|HTTPS| API
    API --> Auth --> Biz
    Biz --> Mongo
    Biz --> Notif
    Biz <-->|Orders, Verify, Refunds| Razorpay
    Razorpay -->|Webhook| API
    Biz <-->|Geocoding & Distance| Maps
    Biz <-->|Prompts & Responses| AI
    Notif -->|Email & SMS| Msg
```

### 17.3 Key Workflow Diagrams

#### Appointment & Consultation Workflow
```mermaid
sequenceDiagram
    actor P as Patient
    participant FE as React Frontend
    participant BE as Express Backend
    participant RP as Razorpay
    participant DB as MongoDB
    actor D as Doctor

    P->>FE: Search & select Doctor + Slot
    FE->>BE: POST /api/appointments
    BE->>DB: Lock slot & create Appointment + Bill
    BE->>RP: Create Razorpay Order
    RP-->>BE: order_id
    BE-->>FE: Return order_id
    P->>RP: Complete Checkout
    RP-->>FE: payment_id + signature
    FE->>BE: POST /api/payments/verify
    BE->>BE: Verify HMAC-SHA256 Signature
    BE->>DB: Mark Payment Successful & Confirm Appointment
    D->>BE: Record Consultation & Prescription
    BE->>DB: Save Consultation & Prescription
    BE-->>P: Notify Prescription Ready
```

#### Emergency & Ambulance Workflow
```mermaid
flowchart LR
    A["Patient / Public User\nClicks Emergency"] --> B{"Call 112\nDirectly?"}
    B -->|Yes| C["Direct Dial 112"]
    B -->|Submit Request| D["Capture GPS or Manual Address\n+ Guardian Contact"]
    D --> E["POST /api/emergencies\nStatus: Requested"]
    E --> F["Notify Dept/Super Admin\n+ Notify Guardian (SMS/Email)"]
    F --> G["Status: Admin Notified"]
    G --> H["Admin Assigns Ambulance\nStatus: Ambulance Assigned"]
    H --> I["Status: On the Way"]
    I --> J["Status: Patient Picked Up"]
    J --> K["Status: Completed"]
```

---

## 18. API Requirements

All APIs follow RESTful conventions under `/api/v1/` and return consistent JSON payloads (`{ success, message, data }`).

| # | Endpoint Group | Base Path | Purpose & Main Operations |
| :---: | :--- | :--- | :--- |
| 1 | **Authentication** | `/api/v1/auth` | Patient/Doctor registration, role-based login, JWT refresh/verification, current user profile (`/me`), password change. |
| 2 | **Patients** | `/api/v1/patients` | Get/update patient profile, manage guardian info, update medical history, view patient dashboard summary. |
| 3 | **Doctors** | `/api/v1/doctors` | Public doctor search & profile view; Doctor profile updates, fee config, working days/timings/breaks/holidays management. |
| 4 | **Departments** | `/api/v1/departments` | Public list of active departments; Super Admin CRUD for creating, updating, and activating/deactivating departments. |
| 5 | **Department Admins** | `/api/v1/department-admin` | Department-scoped dashboard stats, CRUD & activate/deactivate doctors in own department, department appointments, room approvals, and emergencies. |
| 6 | **Super Admins** | `/api/v1/super-admin` | Global dashboard KPIs, create/assign/reassign/deactivate Department Admins, manage all users, platform settings, analytics, and audit logs. |
| 7 | **Hospitals** | `/api/v1/hospitals` | Public hospital search, hospital details, nearby lookup; Super Admin CRUD for hospital registration and facility management. |
| 8 | **Appointments** | `/api/v1/appointments` | Check available slots, book appointment, cancel/reschedule, list appointments (scoped by patient, doctor, dept admin, or super admin), update visit status. |
| 9 | **Medical Records** | `/api/v1/medical-records` | Upload diagnostic reports, list patient records, doctor access to scheduled patient records. |
| 10 | **Prescriptions** | `/api/v1/prescriptions` | Doctor creates/finalizes digital prescription & consultation record; Patient views/downloads prescription. |
| 11 | **Rooms** | `/api/v1/rooms` | View hospital/department room availability; submit room allotment request; Dept/Super Admin approve, reject, or release beds. |
| 12 | **Emergency Requests** | `/api/v1/emergencies` | Submit emergency request (public or patient), track status by code/ID, Admin status progression updates. |
| 13 | **Ambulances** | `/api/v1/ambulances` | Super/Dept Admin ambulance fleet CRUD, view available ambulances, assign ambulance to emergency request. |
| 14 | **Payments** | `/api/v1/payments` | Create Razorpay order, verify payment signature, Razorpay webhook receiver, initiate refunds, fetch transaction history & receipts. |
| 15 | **Notifications** | `/api/v1/notifications` | Fetch user in-app notifications, mark as read/all-read, internal dispatch service triggers. |
| 16 | **Chatbot** | `/api/v1/chatbot` | Send text/voice query with language (`en`/`kn`), return AI response + quick actions, retrieve conversation history. |

---

## 19. UI/UX Requirements

UI/UX prototypes and component layouts are designed using **Google Stitch** to deliver a modern, clean, accessible, and responsive healthcare experience.

### 19.1 Color Palette

| Color Role | Color Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | Medical Blue | `#1976D2` | Primary buttons, active navigation, links, key headers |
| **Secondary / Accent** | Teal | `#14B8A6` | Secondary actions, medical badges, chatbot accents, icons |
| **Background** | White | `#FFFFFF` | Main content surfaces, cards, modals |
| **Soft Surface** | Light Blue | `#F0F7FF` | Subtle section backgrounds, info banners, table hover states |
| **Success** | Success Green | `#22C55E` | Confirmed appointments, successful payments, available beds |
| **Emergency / Alert** | Emergency Red | `#DC2626` | Emergency button, `112` call CTA, critical alerts, cancellations |
| **Typography / Dark** | Dark Navy | `#172B4D` | Primary headings, body text, high-contrast labels |

### 19.2 Interface Requirements by Module
- **Public Website:** Clean hero section with instant search, prominent Emergency Red `#DC2626` action bar, card-based hospital/doctor directories, and mobile-friendly hamburger navigation.
- **Patient Dashboard:** Left sidebar navigation (Overview, Find Doctors/Hospitals, Appointments, Prescriptions & Records, Billing, Rooms, Emergency, Profile), clear status pills, and one-click Razorpay/PDF receipt actions.
- **Doctor Dashboard:** Today's patient queue at the top, quick toggle for availability/breaks, split-pane consultation view (patient history on left, diagnosis & prescription builder on right).
- **Department Admin Dashboard:** Persistent department & hospital badge in header, tab-based management for Doctors, Appointments, Rooms/Beds, and Emergency/Ambulance queue.
- **Super Admin Dashboard:** Executive KPI cards, filterable data tables, visual analytics charts, and audit log viewer.
- **Chatbot UI:** Floating bottom-right launcher (`#1976D2` / `#14B8A6`), expandable card with English/Kannada toggle, microphone button for voice input, quick-reply chips, and clear non-diagnostic disclaimer footer.
- **Emergency Interfaces:** High-contrast `#DC2626` styling, large tap targets for rural/stressed users, instant `tel:112` button, GPS permission prompt with manual fallback, and step-by-step visual status stepper.

---

## 20. Main Application Workflows

### 20.1 Patient Registration and Login
1. User navigates to Register, enters personal details, guardian contact, and password.
2. Backend hashes password with `bcrypt`, creates `Users` (`role: "patient"`) and `Patients` records, and returns a JWT.
3. User is redirected to the Patient Dashboard.

### 20.2 Doctor Discovery
1. Visitor or patient opens Find Doctors, applies filters (department, hospital, location, fee, date).
2. Frontend queries `GET /api/v1/doctors`; backend returns active, verified doctors matching criteria.
3. User views Doctor Profile, qualifications, fee, and live available slots.

### 20.3 Appointment Booking
1. Authenticated patient selects a doctor, date, and open time slot, and enters visit reason.
2. Backend verifies slot availability (excluding breaks, holidays, and existing bookings) and creates an `Appointments` record and `Bills` record.
3. Patient is directed to payment (or confirmation) and receives booking notifications.

### 20.4 Doctor Consultation
1. Doctor views today's appointment queue and opens a patient's appointment.
2. Doctor reviews patient's medical history and uploaded records.
3. Doctor records vitals, observations, and diagnosis in `Consultations` and marks the appointment `Completed`.

### 20.5 Prescription Generation
1. Following consultation, doctor adds medications (name, dosage, frequency, duration, instructions), advised tests, and follow-up date.
2. Doctor submits the form; backend saves `Prescriptions` and triggers a "Prescription Available" notification to the patient.
3. Patient views or downloads the digital prescription from their dashboard.

### 20.6 Payment
1. Patient opens a pending bill and clicks "Pay Now".
2. Backend creates a Razorpay Order; frontend launches Razorpay Checkout.
3. On completion, backend verifies the Razorpay signature (`HMAC-SHA256`), updates `Payments` to `Successful` and `Bills` to `Paid`, generates a digital receipt, and sends confirmation notifications.

### 20.7 Department Admin Doctor Management
1. Department Admin logs in; JWT verifies `role: "department_admin"` and `departmentId`.
2. Admin adds a new doctor, edits details, toggles active status, or deletes a doctor.
3. Backend validates that the target doctor belongs to `req.user.departmentId` before executing any mutation.

### 20.8 Super Admin Department Management
1. Super Admin logs in and navigates to Departments & Admins.
2. Super Admin creates a new department under a hospital, creates/assigns a Department Admin, or reassigns/deactivates an existing admin.
3. Backend updates `Departments` and `DepartmentAdmins` and logs the action in `AuditLogs`.

### 20.9 Room Allotment
1. Patient submits a Room Allotment Request for a hospital, department, and room category (`Pending`).
2. Authorized Department Admin (for that department) or Super Admin reviews bed availability and clicks **Approve**, assigning a bed number.
3. Backend atomically increments `occupiedBeds`, decrements `availableBeds`, updates request status to `Approved`, and notifies the patient. (No room is confirmed prior to admin approval.)

### 20.10 Emergency Request and Ambulance Assignment
1. User clicks **Emergency**, sees the `112` direct call option and disclaimer, and submits patient details + GPS/manual location + guardian contact.
2. Backend creates `EmergencyRequests` (`Requested`), notifies admins and guardian, and updates to `Admin Notified`.
3. Admin assigns an available ambulance (`Ambulance Assigned`) and updates statuses (`On the Way` → `Patient Picked Up` → `Completed`).

### 20.11 Chatbot Assistance
1. User opens the floating chatbot, selects English or Kannada, and types or speaks a query (or taps a quick reply).
2. Backend forwards sanitized prompt + safety system instructions to the AI API and returns structured guidance (never diagnosing or prescribing).
3. If emergency keywords are detected, the chatbot immediately displays `Call 112` and the Emergency Request link.

---

## 21. Project Development Phases

| Phase | Name | Key Activities |
| :---: | :--- | :--- |
| **Phase 1** | **Project Setup and Architecture** | Initialize Git/GitHub repository, React.js frontend & Node.js/Express.js backend scaffolding, environment configs, linting, Google Stitch design tokens. |
| **Phase 2** | **Database Design and Authentication** | Implement 19 Mongoose schemas & indexes; build JWT auth, `bcrypt` hashing, RBAC & department-guard middleware, and audit logging. |
| **Phase 3** | **Public Website and Patient Module** | Build all public pages, patient registration/login, profile, guardian info, medical history, doctor/hospital search, and appointment booking. |
| **Phase 4** | **Doctor Module** | Implement doctor profile, fees, working days/breaks/holidays, appointment queue, consultation notes, and digital prescription generation. |
| **Phase 5** | **Department Admin Module** | Build department-verified dashboard, department-scoped doctor CRUD, department appointments, and strict `403` isolation tests. |
| **Phase 6** | **Super Admin Module** | Build global dashboard, hospital & department CRUD, Department Admin assignment/reassignment, global monitoring, analytics, settings, and audit logs. |
| **Phase 7** | **Hospital and Room Management** | Implement room categories, real-time bed inventory tracking, room allotment requests, and admin approval/release workflows. |
| **Phase 8** | **Emergency and Ambulance Management** | Build Emergency UI, `112` CTA + disclaimer, GPS/manual location capture, ambulance fleet management, and 7-stage status tracking. |
| **Phase 9** | **AI Chatbot Integration** | Build floating bilingual (English/Kannada) text & voice chatbot UI, quick replies, AI API integration, and clinical safety guardrails. |
| **Phase 10** | **Razorpay and Notifications** | Integrate Razorpay Orders, Checkout, HMAC signature verification, webhooks, refunds, digital receipts, and Email/SMS notification triggers. |
| **Phase 11** | **Testing, Security and Deployment** | Execute full test suite (unit, API, RBAC/DBAC, payment, emergency, UI), security hardening, documentation, and production deployment. |

---

## 22. Testing Requirements

| Test Type | Scope & Verification Focus |
| :--- | :--- |
| **Unit Testing** | Fee calculations, slot generation against breaks/holidays, bed availability math, password hashing, and validation helpers. |
| **API Testing** | Automated endpoint verification (e.g., Postman/Supertest) for status codes, payload schemas, and error handling across all 16 API groups. |
| **Integration Testing** | End-to-end flows spanning Express.js services, MongoDB persistence, and mocked/sandbox external APIs. |
| **Authentication Testing** | JWT issuance, expiration handling, invalid/tampered token rejection (`401`), and `bcrypt` password verification. |
| **Role & Department Permission Testing** | Verify `403 Forbidden` when Patient/Doctor hits Admin routes, and critically when a Department Admin attempts to read/modify another department's doctors, rooms, or appointments. |
| **Appointment Booking Testing** | Prevent double-booking of the same slot, respect doctor breaks/holidays, and test cancellation/rescheduling rules. |
| **Payment Testing** | Razorpay test-mode checkout, valid vs. invalid HMAC signature rejection, webhook idempotency, and refund state transitions. |
| **Emergency Workflow Testing** | GPS permission granted vs. denied (manual fallback), guardian SMS trigger, ambulance assignment, and all 7 status transitions. |
| **Responsive UI Testing** | Cross-browser (Chrome, Edge, Firefox, Mobile Safari) and viewport testing (360px mobile, 768px tablet, 1280px desktop) against Google Stitch designs. |
| **Security Testing** | Input sanitization (XSS/NoSQL injection), CORS enforcement, rate limiting, and audit log generation on denied access. |

---

## 23. Future Enhancements

> [!NOTE]
> The items below are **proposed future enhancements** and are **not** part of the current implementation scope.

1. **Native Mobile Application:** Dedicated Android and iOS apps for patients, doctors, and ambulance drivers with push notifications and offline-first emergency caching.
2. **Telemedicine and Video Consultation:** Integrated WebRTC video/audio consultations for remote rural patients unable to travel.
3. **Expanded Indian Language Support:** Extending the UI and AI chatbot beyond English and Kannada to Hindi, Tamil, Telugu, Marathi, and other regional languages.
4. **Advanced Healthcare Analytics:** Predictive bed-demand forecasting, disease-trend heatmaps for rural districts, and automated operational reports.
5. **External Healthcare Provider Integrations:** Interoperability with national digital health ecosystems (e.g., ABDM/ABHA), external diagnostic labs, and pharmacy fulfillment networks.

---

## 24. Project Deliverables

1. **Complete Web Application:** Fully functional SwiftMed platform connecting Public Users, Patients, Doctors, Department Admins, and Super Admins.
2. **Frontend Source Code:** Clean, modular React.js codebase organized by feature/role.
3. **Backend Source Code:** Structured Node.js and Express.js REST API codebase with middleware and services.
4. **MongoDB Database Structure:** Mongoose schemas, indexes, and seed scripts for all 19 collections.
5. **API Documentation:** Comprehensive REST API reference (endpoints, request/response schemas, auth requirements).
6. **UI/UX Designs:** Google Stitch design screens, color tokens, and responsive layout specifications.
7. **Testing Documentation:** Test plan, test cases, and execution results covering security, RBAC/DBAC, payments, and workflows.
8. **Deployment Documentation:** Environment variable checklist, build/start instructions, and hosting setup guide.
9. **Final Project Report:** Complete academic/engineering summary of architecture, implementation, and outcomes.

---

## 25. Acceptance Criteria

SwiftMed will be considered complete and ready for acceptance when all of the following measurable conditions are met:

1. **Authentication & Isolation:** All 4 user roles (`Patient`, `Doctor`, `Department Admin`, `Super Admin`) authenticate via JWT + `bcrypt`, and 100% of cross-role and cross-department access attempts are blocked by the backend with `HTTP 403` and logged in `AuditLogs`.
2. **Public & Patient Flows:** Unauthenticated users can search hospitals, departments, and doctors; authenticated patients can book, reschedule, and cancel appointments, view medical records/prescriptions, and update guardian details.
3. **Doctor Clinical Flow:** Doctors can configure working hours/breaks/holidays, record consultations, and generate digital prescriptions that immediately appear in the patient's portal.
4. **Admin Governance:** Department Admins can manage only their assigned department's doctors, appointments, rooms, and emergencies; Super Admins can manage all hospitals, departments, admins, global settings, and audit logs.
5. **Room Allotment Integrity:** Room/bed counts never decrement on request submission; counts update atomically only upon explicit admin approval.
6. **Emergency & `112` Compliance:** Emergency requests capture GPS or manual location, notify admins and guardians, support all 7 statuses (`Requested` through `Completed`/`Cancelled`), and prominently display the `112` direct call button and disclaimer.
7. **AI Chatbot Safety:** The floating chatbot supports text and voice in English and Kannada, provides quick replies, and never diagnoses, prescribes, or advises altering prescribed treatments.
8. **Payment Security:** Razorpay payments pass server-side HMAC-SHA256 signature verification and webhook validation, accurately reflecting `Pending`, `Successful`, `Failed`, and `Refunded` states with downloadable receipts.
9. **UI & Quality Verification:** All pages adhere to the specified 7-color palette, pass responsive checks across mobile/tablet/desktop, and pass all unit, API, integration, and security test suites without critical defects.
