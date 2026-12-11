import Hospital from "../models/Hospital.js";
import Department from "../models/Department.js";
import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";

const DEFAULT_SLOTS = [
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "04:00 PM",
  "04:30 PM",
];

/**
 * GET /api/v1/hospitals
 */
export const getPublicHospitals = async (req, res, next) => {
  try {
    const { search, city, district } = req.query;
    const filter = { isActive: true };

    if (city) {
      filter["address.city"] = new RegExp(city.trim(), "i");
    }
    if (district) {
      filter["address.district"] = new RegExp(district.trim(), "i");
    }
    if (search) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { name: regex },
        { "address.city": regex },
        { "address.district": regex },
        { facilities: regex },
      ];
    }

    const hospitals = await Hospital.find(filter)
      .populate({
        path: "departments",
        match: { isActive: true },
        select: "name code description",
      })
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: hospitals,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/hospitals/:id
 */
export const getPublicHospitalById = async (req, res, next) => {
  try {
    const hospital = await Hospital.findOne({
      _id: req.params.id,
      isActive: true,
    })
      .populate({
        path: "departments",
        match: { isActive: true },
        select: "name code description",
      })
      .lean();

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found.",
      });
    }

    const doctors = await Doctor.find({
      hospitalId: hospital._id,
      isActive: true,
      isVerified: true,
      isDeleted: false,
    })
      .populate("userId", "name")
      .populate("departmentId", "name code")
      .lean();

    return res.status(200).json({
      success: true,
      data: { hospital, doctors },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/departments
 */
export const getPublicDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate("hospitalId", "name address.city")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: departments,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/specializations
 * Returns sorted unique specializations from active departments and verified active doctors.
 */
export const getPublicSpecializations = async (req, res, next) => {
  try {
    const [doctorSpecs, deptNames] = await Promise.all([
      Doctor.distinct("specialization", {
        isActive: true,
        isVerified: true,
        isDeleted: false,
      }),
      Department.distinct("name", { isActive: true }),
    ]);

    const uniqueMap = new Map();
    for (const raw of [...doctorSpecs, ...deptNames]) {
      const cleaned = String(raw || "").trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, cleaned);
      }
    }

    const specializations = Array.from(uniqueMap.values()).sort((a, b) =>
      a.localeCompare(b)
    );

    return res.status(200).json({
      success: true,
      data: specializations,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/doctors
 */
export const getPublicDoctors = async (req, res, next) => {
  try {
    const { search, specialization, hospitalId, departmentId, city } = req.query;
    const filter = {
      isActive: true,
      isVerified: true,
      isDeleted: false,
    };

    if (specialization) {
      filter.specialization = new RegExp(specialization.trim(), "i");
    }
    if (hospitalId) {
      filter.hospitalId = hospitalId;
    }
    if (departmentId) {
      filter.departmentId = departmentId;
    }

    let doctors = await Doctor.find(filter)
      .populate("userId", "name")
      .populate("hospitalId", "name address contact")
      .populate("departmentId", "name code")
      .sort({ experienceYears: -1 })
      .lean();

    if (city) {
      const cityRegex = new RegExp(city.trim(), "i");
      doctors = doctors.filter((doc) =>
        cityRegex.test(doc.hospitalId?.address?.city || "")
      );
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), "i");
      doctors = doctors.filter(
        (doc) =>
          searchRegex.test(doc.userId?.name || "") ||
          searchRegex.test(doc.specialization || "") ||
          searchRegex.test(doc.hospitalId?.name || "") ||
          searchRegex.test(doc.departmentId?.name || "")
      );
    }

    return res.status(200).json({
      success: true,
      data: doctors,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/doctors/:id
 */
export const getPublicDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({
      _id: req.params.id,
      isActive: true,
      isVerified: true,
      isDeleted: false,
    })
      .populate("userId", "name")
      .populate("hospitalId", "name address contact")
      .populate("departmentId", "name code")
      .lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/doctors/:id/slots?date=YYYY-MM-DD
 */
export const getDoctorAvailableSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Query parameter 'date' (YYYY-MM-DD) is required.",
      });
    }

    const doctor = await Doctor.findOne({
      _id: req.params.id,
      isActive: true,
      isVerified: true,
      isDeleted: false,
    }).lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    const targetDate = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(targetDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format. Use YYYY-MM-DD.",
      });
    }

    // Check holidays
    const onHoliday = (doctor.availability?.holidays || []).some(
      (h) =>
        targetDate >= new Date(h.startDate) && targetDate <= new Date(h.endDate)
    );
    if (onHoliday) {
      return res.status(200).json({
        success: true,
        data: { date, slots: [], unavailableReason: "Doctor is on holiday." },
      });
    }

    const bookedAppointments = await Appointment.find({
      doctorId: doctor._id,
      appointmentDate: targetDate,
      status: { $in: ["Scheduled", "In Progress", "Completed"] },
    })
      .select("timeSlot")
      .lean();

    const bookedSet = new Set(bookedAppointments.map((a) => a.timeSlot));
    const slots = DEFAULT_SLOTS.map((time) => ({
      time,
      available: !bookedSet.has(time),
    }));

    return res.status(200).json({
      success: true,
      data: { date, slots },
    });
  } catch (error) {
    return next(error);
  }
};
