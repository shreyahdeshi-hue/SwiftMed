import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import {
  Ambulance,
  Department,
  DepartmentAdmin,
  Doctor,
  Hospital,
  Patient,
  Room,
  User,
} from "../models/index.js";
import { seedSuperAdmin } from "./seedSuperAdmin.js";

const getOrCreateUser = async ({ name, email, phone, password, role, isActive = true }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return { user: existing, created: false };
  }
  const user = await User.create({
    name,
    email: normalizedEmail,
    phone,
    passwordHash: password,
    role,
    isActive,
  });
  return { user, created: true };
};

export const seedDemoData = async () => {
  const demoPassword = process.env.DEMO_SEED_PASSWORD;
  if (!demoPassword || demoPassword.length < 8) {
    throw new Error(
      "DEMO_SEED_PASSWORD (min 8 chars) must be set in environment to seed demo accounts."
    );
  }

  // 1. Seed initial Super Admin using existing seedSuperAdmin.js
  const superAdminResult = await seedSuperAdmin();
  const superAdminUser = await User.findOne({ role: "super_admin" });

  // 2. Seed Hospitals
  const hospitalSpecs = [
    {
      name: "District General Hospital, Mysuru",
      address: {
        street: "Irwin Road",
        city: "Mysuru",
        district: "Mysuru",
        state: "Karnataka",
        pincode: "570001",
      },
      location: { lat: 12.3118, lng: 76.6529 },
      contact: {
        phone: "0821-2443210",
        emergencyPhone: "0821-2443999",
        email: "contact@dghmysuru.swiftmed.demo",
      },
      operatingHours: "24/7",
      facilities: ["24/7 Emergency", "ICU", "Diagnostic Lab", "Pharmacy", "Ambulance Service"],
    },
    {
      name: "Cauvery Rural Health Center",
      address: {
        street: "Mandya Highway",
        city: "Srirangapatna",
        district: "Mandya",
        state: "Karnataka",
        pincode: "571438",
      },
      location: { lat: 12.4237, lng: 76.6829 },
      contact: {
        phone: "0823-6252100",
        emergencyPhone: "0823-6252999",
        email: "help@cauveryrural.swiftmed.demo",
      },
      operatingHours: "24/7",
      facilities: ["24/7 Emergency", "Maternity Ward", "Pharmacy", "Ambulance Service"],
    },
  ];

  const hospitals = [];
  for (const spec of hospitalSpecs) {
    let hosp = await Hospital.findOne({ name: spec.name });
    if (!hosp) {
      hosp = await Hospital.create(spec);
    }
    hospitals.push(hosp);
  }

  // 3. Seed Departments linked to Hospitals
  const deptSpecs = [
    {
      hospitalId: hospitals[0]._id,
      name: "Cardiology",
      code: "CARD",
      description: "Heart & vascular specialist care, ECG, and cardiac ICU.",
    },
    {
      hospitalId: hospitals[0]._id,
      name: "Pediatrics",
      code: "PED",
      description: "Child health, immunization, and neonatal care.",
    },
    {
      hospitalId: hospitals[1]._id,
      name: "General Medicine",
      code: "GENMED",
      description: "Primary care, fever clinics, and chronic disease management.",
    },
    {
      hospitalId: hospitals[1]._id,
      name: "Emergency Medicine",
      code: "EMERG",
      description: "24/7 trauma stabilization and rural emergency response.",
    },
  ];

  const departments = [];
  for (const spec of deptSpecs) {
    let dept = await Department.findOne({
      hospitalId: spec.hospitalId,
      code: spec.code,
    });
    if (!dept) {
      dept = await Department.create({
        ...spec,
        createdBy: superAdminUser._id,
      });
    }
    departments.push(dept);
  }

  // 4. Seed Department Admins (one per department)
  const deptAdminSpecs = [
    {
      name: "Kiran Deshmukh",
      email: "cardiology.admin@swiftmed.demo",
      phone: "9845011101",
      hospitalId: hospitals[0]._id,
      departmentId: departments[0]._id,
    },
    {
      name: "Meera Nair",
      email: "pediatrics.admin@swiftmed.demo",
      phone: "9845011102",
      hospitalId: hospitals[0]._id,
      departmentId: departments[1]._id,
    },
    {
      name: "Raghavendra Rao",
      email: "genmed.admin@swiftmed.demo",
      phone: "9845011103",
      hospitalId: hospitals[1]._id,
      departmentId: departments[2]._id,
    },
    {
      name: "Suresh Gowda",
      email: "emergency.admin@swiftmed.demo",
      phone: "9845011104",
      hospitalId: hospitals[1]._id,
      departmentId: departments[3]._id,
    },
  ];

  for (const spec of deptAdminSpecs) {
    const { user } = await getOrCreateUser({
      name: spec.name,
      email: spec.email,
      phone: spec.phone,
      password: demoPassword,
      role: "department_admin",
      isActive: true,
    });

    const existingAssignment = await DepartmentAdmin.findOne({
      userId: user._id,
    });
    if (!existingAssignment) {
      const activeForDept = await DepartmentAdmin.findOne({
        departmentId: spec.departmentId,
        isActive: true,
      });
      if (!activeForDept) {
        await DepartmentAdmin.create({
          userId: user._id,
          hospitalId: spec.hospitalId,
          departmentId: spec.departmentId,
          assignedBy: superAdminUser._id,
          isActive: true,
        });
      }
    }
  }

  // 5. Seed Verified & Active Doctors
  const doctorSpecs = [
    {
      name: "Dr. Ananya Rao",
      email: "ananya.rao@swiftmed.demo",
      phone: "9845022201",
      hospitalId: hospitals[0]._id,
      departmentId: departments[0]._id,
      qualifications: ["MBBS", "MD", "DM (Cardiology)"],
      specialization: "Cardiology",
      registrationNumber: "KMC-40101",
      experienceYears: 12,
      consultationFee: 500,
      languages: ["English", "Kannada"],
    },
    {
      name: "Dr. Priya Sharma",
      email: "priya.sharma@swiftmed.demo",
      phone: "9845022202",
      hospitalId: hospitals[0]._id,
      departmentId: departments[1]._id,
      qualifications: ["MBBS", "MD (Pediatrics)"],
      specialization: "Pediatrics",
      registrationNumber: "KMC-40102",
      experienceYears: 9,
      consultationFee: 400,
      languages: ["English", "Kannada", "Hindi"],
    },
    {
      name: "Dr. Rajesh Kulkarni",
      email: "rajesh.kulkarni@swiftmed.demo",
      phone: "9845022203",
      hospitalId: hospitals[1]._id,
      departmentId: departments[2]._id,
      qualifications: ["MBBS", "MD (General Medicine)"],
      specialization: "General Medicine",
      registrationNumber: "KMC-40103",
      experienceYears: 15,
      consultationFee: 300,
      languages: ["English", "Kannada"],
    },
    {
      name: "Dr. Vikram Hegde",
      email: "vikram.hegde@swiftmed.demo",
      phone: "9845022204",
      hospitalId: hospitals[1]._id,
      departmentId: departments[3]._id,
      qualifications: ["MBBS", "MD (Emergency Medicine)"],
      specialization: "Emergency Medicine",
      registrationNumber: "KMC-40104",
      experienceYears: 8,
      consultationFee: 350,
      languages: ["English", "Kannada"],
    },
  ];

  for (const spec of doctorSpecs) {
    const { user } = await getOrCreateUser({
      name: spec.name,
      email: spec.email,
      phone: spec.phone,
      password: demoPassword,
      role: "doctor",
      isActive: true,
    });

    const existingDoc = await Doctor.findOne({
      registrationNumber: spec.registrationNumber,
    });
    if (!existingDoc) {
      await Doctor.create({
        userId: user._id,
        hospitalId: spec.hospitalId,
        departmentId: spec.departmentId,
        qualifications: spec.qualifications,
        specialization: spec.specialization,
        registrationNumber: spec.registrationNumber,
        experienceYears: spec.experienceYears,
        consultationFee: spec.consultationFee,
        languages: spec.languages,
        isVerified: true,
        isActive: true,
      });
    }
  }

  // 6. Seed Sample Patient
  const { user: patUser } = await getOrCreateUser({
    name: "Lakshmi Devi",
    email: "patient.demo@swiftmed.demo",
    phone: "9845033301",
    password: demoPassword,
    role: "patient",
    isActive: true,
  });
  const existingPatient = await Patient.findOne({ userId: patUser._id });
  if (!existingPatient) {
    await Patient.create({
      userId: patUser._id,
      gender: "Female",
      bloodGroup: "O+",
      address: {
        street: "Temple Street",
        city: "Srirangapatna",
        district: "Mandya",
        state: "Karnataka",
        pincode: "571438",
      },
      guardian: {
        name: "Mahesh Kumar",
        relationship: "Spouse",
        phone: "9845033302",
      },
    });
  }

  // 7. Seed Sample Rooms across all 5 categories
  const roomSpecs = [
    { hospitalId: hospitals[0]._id, departmentId: departments[0]._id, category: "ICU", totalBeds: 10 },
    { hospitalId: hospitals[0]._id, departmentId: departments[0]._id, category: "Private", totalBeds: 8 },
    { hospitalId: hospitals[0]._id, departmentId: departments[1]._id, category: "General Ward", totalBeds: 20 },
    { hospitalId: hospitals[1]._id, departmentId: departments[2]._id, category: "Semi-Private", totalBeds: 12 },
    { hospitalId: hospitals[1]._id, departmentId: departments[3]._id, category: "Emergency Bed", totalBeds: 6 },
  ];

  for (const spec of roomSpecs) {
    const existingRoom = await Room.findOne({
      hospitalId: spec.hospitalId,
      departmentId: spec.departmentId,
      category: spec.category,
    });
    if (!existingRoom) {
      await Room.create({
        ...spec,
        occupiedBeds: 0,
        availableBeds: spec.totalBeds,
      });
    }
  }

  // 8. Seed Sample Ambulances
  const ambulanceSpecs = [
    {
      hospitalId: hospitals[0]._id,
      vehicleNumber: "KA-09-G-4102",
      driverName: "Ramesh Gowda",
      driverPhone: "9845044401",
      type: "ALS/ICU",
      availabilityStatus: "Available",
    },
    {
      hospitalId: hospitals[1]._id,
      vehicleNumber: "KA-11-G-2208",
      driverName: "Basavaraj S",
      driverPhone: "9845044402",
      type: "Basic",
      availabilityStatus: "Available",
    },
    {
      hospitalId: hospitals[1]._id,
      vehicleNumber: "KA-11-G-2209",
      driverName: "Manjunath K",
      driverPhone: "9845044403",
      type: "Basic",
      availabilityStatus: "Maintenance",
    },
  ];

  for (const spec of ambulanceSpecs) {
    const existingAmb = await Ambulance.findOne({
      vehicleNumber: spec.vehicleNumber,
    });
    if (!existingAmb) {
      await Ambulance.create(spec);
    }
  }

  return {
    superAdmin: superAdminResult,
    hospitals: await Hospital.countDocuments(),
    departments: await Department.countDocuments(),
    departmentAdmins: await DepartmentAdmin.countDocuments(),
    doctors: await Doctor.countDocuments(),
    patients: await Patient.countDocuments(),
    rooms: await Room.countDocuments(),
    ambulances: await Ambulance.countDocuments(),
  };
};

if (process.argv[1] && process.argv[1].endsWith("seedDemoData.js")) {
  connectDB()
    .then(async (connected) => {
      if (!connected) {
        throw new Error("Database connection failed");
      }
      const summary = await seedDemoData();
      console.log("[SwiftMed Seed Summary]", JSON.stringify(summary));
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("[SwiftMed Seed Error]", err.message);
      await mongoose.disconnect();
      process.exit(1);
    });
}
