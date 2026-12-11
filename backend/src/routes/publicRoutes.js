import { Router } from "express";
import {
  getDoctorAvailableSlots,
  getPublicDepartments,
  getPublicDoctorById,
  getPublicDoctors,
  getPublicHospitalById,
  getPublicHospitals,
  getPublicSpecializations,
} from "../controllers/publicController.js";

const router = Router();

router.get("/hospitals", getPublicHospitals);
router.get("/hospitals/:id", getPublicHospitalById);
router.get("/departments", getPublicDepartments);
router.get("/specializations", getPublicSpecializations);
router.get("/doctors", getPublicDoctors);
router.get("/doctors/:id", getPublicDoctorById);
router.get("/doctors/:id/slots", getDoctorAvailableSlots);

export default router;
