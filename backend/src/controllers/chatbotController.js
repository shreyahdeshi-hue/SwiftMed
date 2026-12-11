import ChatbotConversation from "../models/ChatbotConversation.js";
import Doctor from "../models/Doctor.js";
import Hospital from "../models/Hospital.js";

const EMERGENCY_KEYWORDS = [
  "chest pain",
  "heart attack",
  "can't breathe",
  "cannot breathe",
  "breathing difficulty",
  "shortness of breath",
  "severe bleeding",
  "unconscious",
  "fainted",
  "stroke",
  "seizure",
  "poison",
  "suicide",
  "ಎದೆ ನೋವು",
  "ಉಸಿರಾಟ",
  "ರಕ್ತಸ್ರಾವ",
  "ಪ್ರಜ್ಞೆ",
];

const UNSAFE_REQUEST_KEYWORDS = [
  "diagnose",
  "what disease do i have",
  "prescribe",
  "which medicine should i take",
  "dosage",
  "stop taking",
  "change my medicine",
  "replace my medicine",
  "ಚಿಕಿತ್ಸೆ ಬದಲಿಸಿ",
  "ಔಷಧಿ ಬರೆಯಿರಿ",
];

const DISCLAIMER = {
  en: "Note: SwiftMed AI does not diagnose conditions, prescribe medicines, or alter prescribed treatments. Please consult a qualified doctor.",
  kn: "ಗಮನಿಸಿ: SwiftMed AI ರೋಗನಿರ್ಣಯ ಮಾಡುವುದಿಲ್ಲ, ಔಷಧಿಗಳನ್ನು ಸೂಚಿಸುವುದಿಲ್ಲ ಅಥವಾ ವೈದ್ಯರ ಚಿಕಿತ್ಸೆಯನ್ನು ಬದಲಾಯಿಸಲು ಸಲಹೆ ನೀಡುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ಅರ್ಹ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
};

const SYMPTOM_CATALOG = [
  {
    id: "headache",
    label: { en: "headache", kn: "ತಲೆನೋವು" },
    keywords: ["headache", "migraine", "head pain", "head ache", "ತಲೆನೋವು"],
    specialty: "General Medicine",
  },
  {
    id: "dizziness",
    label: { en: "dizziness", kn: "ತಲೆಸುತ್ತು" },
    keywords: ["dizzy", "dizziness", "lightheaded", "light-headed", "vertigo", "spinning", "ತಲೆಸುತ್ತು"],
    specialty: "General Medicine",
  },
  {
    id: "fever",
    label: { en: "fever", kn: "ಜ್ವರ" },
    keywords: ["fever", "feverish", "high temperature", "chills", "ಜ್ವರ"],
    specialty: "General Medicine",
  },
  {
    id: "nausea",
    label: { en: "nausea / vomiting", kn: "ವಾಕರಿಕೆ / ವಾಂತಿ" },
    keywords: ["nausea", "nauseous", "vomit", "vomiting", "queasy", "ವಾಕರಿಕೆ", "ವಾಂತಿ"],
    specialty: "General Medicine",
  },
  {
    id: "cough_cold",
    label: { en: "cough / cold", kn: "ಕೆಮ್ಮು / ಶೀತ" },
    keywords: ["cough", "coughing", "cold", "sneezing", "sore throat", "throat", "runny nose", "ಕೆಮ್ಮು", "ಶೀತ", "ಗಂಟಲು"],
    specialty: "General Medicine",
  },
  {
    id: "stomach_pain",
    label: { en: "stomach pain", kn: "ಹೊಟ್ಟೆ ನೋವು" },
    keywords: ["stomach", "abdominal", "abdomen", "belly", "diarrhea", "acidity", "ಹೊಟ್ಟೆ ನೋವು", "ಬೇಧಿ"],
    specialty: "General Medicine",
  },
  {
    id: "fatigue",
    label: { en: "fatigue / weakness", kn: "ಸುಸ್ತು / ದೌರ್ಬಲ್ಯ" },
    keywords: ["fatigue", "tired", "weakness", "weak", "exhausted", "lethargy", "ಸುಸ್ತು"],
    specialty: "General Medicine",
  },
  {
    id: "body_pain",
    label: { en: "body / joint pain", kn: "ದೇಹ / ಕೀಲು ನೋವು" },
    keywords: ["body pain", "joint", "back pain", "backache", "muscle pain", "rash", "allergy", "ದೇಹ ನೋವು", "ಕೀಲು ನೋವು"],
    specialty: "General Medicine",
  },
  {
    id: "cardiac_symptom",
    label: { en: "heart palpitations / blood pressure concern", kn: "ಹೃದಯ ಬಡಿತ / ರಕ್ತದೊತ್ತಡ" },
    keywords: ["heart", "palpitation", "palpitations", "blood pressure", "bp", "cardiac", "ಹೃದಯ", "ರಕ್ತದೊತ್ತಡ"],
    specialty: "Cardiology",
  },
  {
    id: "pediatric_symptom",
    label: { en: "child health concern", kn: "ಮಕ್ಕಳ ಆರೋಗ್ಯ ಸಮಸ್ಯೆ" },
    keywords: ["child", "baby", "kid", "infant", "toddler", "pediatric", "ಮಗು", "ಶಿಶು", "ಮಕ್ಕಳ"],
    specialty: "Pediatrics",
  },
  {
    id: "injury",
    label: { en: "injury / trauma", kn: "ಗಾಯ / ಅಪಘಾತ" },
    keywords: ["fracture", "injury", "burn", "accident", "trauma", "wound", "ಗಾಯ", "ಅಪಘಾತ", "ಮೂಳೆ"],
    specialty: "Emergency Medicine",
  },
];

const SPECIALTY_CARE_TIPS = {
  Cardiology: {
    en: "Rest comfortably, avoid strenuous activity, and monitor for any chest pain, shortness of breath, or fainting.",
    kn: "ಆರಾಮವಾಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ, ಭಾರವಾದ ಕೆಲಸಗಳನ್ನು ತಪ್ಪಿಸಿ ಮತ್ತು ಎದೆ ನೋವು ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ ಕಂಡುಬಂದರೆ ಗಮನಿಸಿ.",
  },
  Pediatrics: {
    en: "Keep the child hydrated, monitor body temperature, and seek prompt pediatric evaluation if symptoms persist or worsen.",
    kn: "ಮಗುವಿಗೆ ಸಾಕಷ್ಟು ದ್ರವ ಆಹಾರ ನೀಡಿ, ಜ್ವರವನ್ನು ಗಮನಿಸಿ ಮತ್ತು ಲಕ್ಷಣಗಳು ಮುಂದುವರಿದರೆ ಮಕ್ಕಳ ವೈದ್ಯರನ್ನು ಭೇಟಿಯಾಗಿ.",
  },
  "Emergency Medicine": {
    en: "Keep the injured area still and clean. If bleeding is heavy or pain is severe, seek immediate emergency care.",
    kn: "ಗಾಯಗೊಂಡ ಭಾಗವನ್ನು ಅಲುಗಾಡಿಸದೆ ಸ್ವಚ್ಛವಾಗಿಡಿ. ತೀವ್ರ ನೋವು ಅಥವಾ ರಕ್ತಸ್ರಾವವಿದ್ದರೆ ತಕ್ಷಣ ತುರ್ತು ಚಿಕಿತ್ಸೆ ಪಡೆಯಿರಿ.",
  },
  "General Medicine": {
    en: "Stay hydrated, rest in a comfortable position (sit or lie down if dizzy), and avoid taking unprescribed medicines.",
    kn: "ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ, ಆರಾಮವಾಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ (ತಲೆಸುತ್ತಿದ್ದರೆ ಕುಳಿತುಕೊಳ್ಳಿ ಅಥವಾ ಮಲಗಿ) ಮತ್ತು ವೈದ್ಯರ ಸಲಹೆಯಿಲ್ಲದೆ ಔಷಧಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.",
  },
};

const DURATION_KEYWORDS = [
  "today", "yesterday", "morning", "tonight", "night", "hour", "hours", "hr", "hrs",
  "day", "days", "week", "weeks", "month", "since",
  "ದಿನ", "ವಾರ", "ಗಂಟೆ", "ಇಂದು", "ನಿನ್ನೆ", "ಬೆಳಿಗ್ಗೆ",
];

const SEVERITY_KEYWORDS = [
  "mild", "moderate", "severe", "worse", "worsening", "high", "low", "bad",
  "slight", "intense", "bearable", "manageable", "a lot", "little",
  "ಸಾಧಾರಣ", "ಕಡಿಮೆ", "ತೀವ್ರ", "ಹೆಚ್ಚಾಗುತ್ತಿದೆ",
];

const FOLLOW_UP_CHIPS = {
  both: {
    en: ["Since today - Mild", "2-3 days - Moderate", "More than 3 days", "Severe / Getting worse"],
    kn: ["ಇಂದಿನಿಂದ - ಕಡಿಮೆ", "2-3 ದಿನಗಳು - ಸಾಧಾರಣ", "3 ದಿನಕ್ಕಿಂತ ಹೆಚ್ಚು", "ತೀವ್ರ / ಹೆಚ್ಚಾಗುತ್ತಿದೆ"],
  },
  durationOnly: {
    en: ["Since today", "2-3 days", "More than 3 days"],
    kn: ["ಇಂದಿನಿಂದ", "2-3 ದಿನಗಳು", "3 ದಿನಕ್ಕಿಂತ ಹೆಚ್ಚು"],
  },
  severityOnly: {
    en: ["Mild", "Moderate", "Severe / Getting worse"],
    kn: ["ಕಡಿಮೆ", "ಸಾಧಾರಣ", "ತೀವ್ರ / ಹೆಚ್ಚಾಗುತ್ತಿದೆ"],
  },
};

const isEmergencyQuery = (text) => {
  const lower = text.toLowerCase();
  return EMERGENCY_KEYWORDS.some((kw) => lower.includes(kw));
};

const isUnsafeMedicalRequest = (text) => {
  const lower = text.toLowerCase();
  return UNSAFE_REQUEST_KEYWORDS.some((kw) => lower.includes(kw));
};

const fetchRecommendedDoctors = async (preferredSpecialty = null, limit = 4) => {
  const baseFilter = {
    isActive: true,
    isVerified: true,
    isDeleted: false,
  };

  let doctors = [];
  if (preferredSpecialty) {
    doctors = await Doctor.find({
      ...baseFilter,
      specialization: new RegExp(preferredSpecialty, "i"),
    })
      .populate("userId", "name")
      .populate("hospitalId", "name address.city")
      .populate("departmentId", "name")
      .sort({ experienceYears: -1 })
      .limit(limit)
      .lean();
  }

  if (doctors.length === 0) {
    doctors = await Doctor.find(baseFilter)
      .populate("userId", "name")
      .populate("hospitalId", "name address.city")
      .populate("departmentId", "name")
      .sort({ experienceYears: -1 })
      .limit(limit)
      .lean();
  }

  return doctors.map((doc) => ({
    _id: doc._id,
    name: doc.userId?.name || "Verified Doctor",
    specialization: doc.specialization,
    hospitalName: doc.hospitalId?.name || "SwiftMed Partner Hospital",
    city: doc.hospitalId?.address?.city || "",
    consultationFee: doc.consultationFee ?? 0,
    experienceYears: doc.experienceYears ?? 0,
    workingDays: doc.workingDays || [],
  }));
};

const extractSymptoms = (text) => {
  const lower = String(text || "").toLowerCase();
  return SYMPTOM_CATALOG.filter((item) =>
    item.keywords.some((kw) => lower.includes(kw))
  );
};

const pickPrimarySpecialty = (symptomItems) => {
  const priority = ["Emergency Medicine", "Cardiology", "Pediatrics", "General Medicine"];
  for (const spec of priority) {
    if (symptomItems.some((s) => s.specialty === spec)) {
      return spec;
    }
  }
  return "General Medicine";
};

const formatSymptomList = (symptomItems, lang) =>
  symptomItems.map((s) => s.label[lang]).join(", ");

const buildSafeResponse = async (message, language = "en", recentMessages = []) => {
  const lang = language === "kn" ? "kn" : "en";
  const lower = message.toLowerCase();
  const recentUserText = recentMessages
    .filter((m) => m.sender === "user")
    .slice(-6)
    .map((m) => m.text.toLowerCase())
    .join(" ");
  const combinedContext = `${recentUserText} ${lower}`.trim();

  // 1. Red-flag emergency guardrail (highest priority)
  if (isEmergencyQuery(message) || lower.includes("emergency") || lower.includes("ತುರ್ತು")) {
    return {
      isEmergency: true,
      actions: [
        { label: lang === "kn" ? "112 ಗೆ ಕರೆ ಮಾಡಿ" : "Call 112 Now", type: "tel", target: "tel:112" },
        { label: lang === "kn" ? "ತುರ್ತು ಸಹಾಯ ಫಾರ್ಮ್" : "Open Emergency Request", type: "route", target: "/emergency" },
      ],
      recommendedDoctors: [],
      followUpChips: [],
      reply:
        lang === "kn"
          ? "ತುರ್ತು ಪರಿಸ್ಥಿತಿ ಕಂಡುಬಂದಿದೆ! ತಕ್ಷಣವೇ ಭಾರತದ ರಾಷ್ಟ್ರೀಯ ತುರ್ತು ಸಂಖ್ಯೆ 112 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ SwiftMed ತುರ್ತು ಸಹಾಯ ಫಾರ್ಮ್ ಬಳಸಿ."
          : "This sounds like an urgent medical situation. Please call India's National Emergency Number (112) immediately or submit a SwiftMed Emergency Request.",
    };
  }

  // 2. Non-diagnostic / non-prescriptive guardrail
  if (isUnsafeMedicalRequest(message)) {
    const doctors = await fetchRecommendedDoctors(null, 3);
    return {
      isEmergency: false,
      actions: [
        { label: lang === "kn" ? "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ" : "Find a Doctor", type: "route", target: "/doctors" },
      ],
      recommendedDoctors: doctors,
      followUpChips: [],
      reply:
        lang === "kn"
          ? `ನಾನು ರೋಗನಿರ್ಣಯ ಮಾಡಲು, ಔಷಧಿಗಳನ್ನು ಸೂಚಿಸಲು ಅಥವಾ ನಿಮ್ಮ ವೈದ್ಯರು ನೀಡಿದ ಚಿಕಿತ್ಸೆಯನ್ನು ಬದಲಾಯಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ತಪಾಸಣೆಗಾಗಿ ಕೆಳಗಿನ ಪರಿಶೀಲಿತ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.\n\n${DISCLAIMER.kn}`
          : `I cannot diagnose medical conditions, prescribe medications, or recommend changing your prescribed treatment. You can book a consultation with one of our verified doctors below.\n\n${DISCLAIMER.en}`,
    };
  }

  // 3. Stateful symptom understanding & follow-up triage
  const previousSymptoms = extractSymptoms(recentUserText);
  const currentSymptoms = extractSymptoms(message);
  const prevIds = new Set(previousSymptoms.map((s) => s.id));
  const newlyReportedSymptoms = currentSymptoms.filter((s) => !prevIds.has(s.id));

  const allSymptomsMap = new Map();
  for (const s of [...previousSymptoms, ...currentSymptoms]) {
    allSymptomsMap.set(s.id, s);
  }
  const allSymptoms = Array.from(allSymptomsMap.values());

  const hasDuration = DURATION_KEYWORDS.some((kw) => combinedContext.includes(kw));
  const hasSeverity = SEVERITY_KEYWORDS.some((kw) => combinedContext.includes(kw));
  const isSevereFollowUp =
    lower.includes("severe") ||
    lower.includes("getting worse") ||
    lower.includes("worsening") ||
    lower.includes("ತೀವ್ರ") ||
    lower.includes("ಹೆಚ್ಚಾಗುತ್ತಿದೆ");

  if (allSymptoms.length > 0) {
    const primarySpecialty = pickPrimarySpecialty(allSymptoms);
    const careTip = SPECIALTY_CARE_TIPS[primarySpecialty] || SPECIALTY_CARE_TIPS["General Medicine"];
    const doctors = await fetchRecommendedDoctors(primarySpecialty, 4);
    const allSummary = formatSymptomList(allSymptoms, lang);

    // 3a. Severe / worsening escalation
    if (isSevereFollowUp) {
      return {
        isEmergency: true,
        actions: [
          { label: lang === "kn" ? "112 ಗೆ ಕರೆ ಮಾಡಿ" : "Call 112 Now", type: "tel", target: "tel:112" },
          { label: lang === "kn" ? "ತುರ್ತು ಸಹಾಯ ಫಾರ್ಮ್" : "Open Emergency Request", type: "route", target: "/emergency" },
        ],
        recommendedDoctors: doctors,
        followUpChips: [],
        reply:
          lang === "kn"
            ? `ನಿಮ್ಮ ಲಕ್ಷಣಗಳು (${allSummary}) ತೀವ್ರವಾಗಿದ್ದರೆ ಅಥವಾ ಹೆಚ್ಚಾಗುತ್ತಿದ್ದರೆ, ತಡಮಾಡದೆ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಿ ಅಥವಾ 112 ಗೆ ಕರೆ ಮಾಡಿ. ತುರ್ತು ಅಲ್ಲದಿದ್ದರೆ ಕೆಳಗಿನ ${primarySpecialty} ವೈದ್ಯರೊಂದಿಗೆ ತಕ್ಷಣ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಬಹುದು.\n\n${DISCLAIMER.kn}`
            : `Because your symptoms (${allSummary}) are severe or getting worse, please seek prompt medical care or call 112 if you develop chest pain, trouble breathing, confusion, or fainting. You can also book an urgent consultation with a verified ${primarySpecialty} doctor below.\n\n${DISCLAIMER.en}`,
      };
    }

    // 3b. Additional symptom reported on top of earlier symptoms
    if (previousSymptoms.length > 0 && newlyReportedSymptoms.length > 0) {
      const newText = formatSymptomList(newlyReportedSymptoms, lang);
      const prevText = formatSymptomList(previousSymptoms, lang);

      let followUpPrompt = "";
      let chips = [];
      if (!hasDuration && !hasSeverity) {
        followUpPrompt =
          lang === "kn"
            ? `ಇವು (${allSummary}) ಎಷ್ಟು ಸಮಯದಿಂದ ಇವೆ ಮತ್ತು ತೀವ್ರತೆ ಹೇಗಿದೆ?`
            : `How long have you been experiencing ${allSummary}, and how severe are they (mild, moderate, or severe)?`;
        chips = FOLLOW_UP_CHIPS.both[lang];
      } else if (!hasDuration) {
        followUpPrompt =
          lang === "kn"
            ? `ಈ ಲಕ್ಷಣಗಳು (${allSummary}) ಎಷ್ಟು ದಿನಗಳಿಂದ ಇವೆ?`
            : `How long have you had these symptoms (${allSummary})?`;
        chips = FOLLOW_UP_CHIPS.durationOnly[lang];
      } else if (!hasSeverity) {
        followUpPrompt =
          lang === "kn"
            ? `ಈಗ ತೀವ್ರತೆ ಹೇಗಿದೆ (ಕಡಿಮೆ, ಸಾಧಾರಣ ಅಥವಾ ತೀವ್ರ)?`
            : `How severe are your symptoms (${allSummary}) right now — mild, moderate, or severe?`;
        chips = FOLLOW_UP_CHIPS.severityOnly[lang];
      }

      return {
        isEmergency: false,
        actions: [],
        recommendedDoctors: doctors,
        followUpChips: chips,
        reply:
          lang === "kn"
            ? `ಸರಿ, ನಿಮ್ಮ ಹಿಂದಿನ ${prevText} ಜೊತೆಗೆ **${newText}** ಕೂಡ ಇದೆ ಎಂದು ನಾನು ಗಮನಿಸಿದ್ದೇನೆ.\n\n${careTip.kn}${followUpPrompt ? `\n\n${followUpPrompt}` : ""}\n\nಕೆಳಗಿನ ನವೀಕರಿಸಿದ ${primarySpecialty} ವೈದ್ಯರ ಪಟ್ಟಿಯಿಂದ ನೀವು ನೇರವಾಗಿ ಸ್ಲಾಟ್ ಆಯ್ಕೆ ಮಾಡಬಹುದು.\n\n${DISCLAIMER.kn}`
            : `Got it — I've noted **${newText}** along with your earlier **${prevText}**.\n\n${careTip.en}${followUpPrompt ? `\n\n${followUpPrompt}` : ""}\n\nI've updated the recommended ${primarySpecialty} doctors below — you can select one anytime to check available slots.\n\n${DISCLAIMER.en}`,
      };
    }

    // 3c. First symptom(s) reported, missing duration or severity
    if (!hasDuration && !hasSeverity) {
      return {
        isEmergency: false,
        actions: [],
        recommendedDoctors: doctors,
        followUpChips: FOLLOW_UP_CHIPS.both[lang],
        reply:
          lang === "kn"
            ? `ನಿಮ್ಮ ಲಕ್ಷಣ (${allSummary}) ಕುರಿತು ಮಾಹಿತಿ ನೀಡಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು.\n\n${careTip.kn}\n\nಉತ್ತಮವಾಗಿ ಮಾರ್ಗದರ್ಶನ ನೀಡಲು:\n1. ಈ ಲಕ್ಷಣಗಳು ಎಷ್ಟು ದಿನಗಳಿಂದ ಇವೆ?\n2. ತೀವ್ರತೆ ಹೇಗಿದೆ (ಕಡಿಮೆ, ಸಾಧಾರಣ ಅಥವಾ ತೀವ್ರ)?\n\nಕೆಳಗಿನ ${primarySpecialty} ಪರಿಶೀಲಿತ ವೈದ್ಯರಿಂದ ನೀವು ನೇರವಾಗಿ ಸ್ಲಾಟ್ ಆಯ್ಕೆ ಮಾಡಬಹುದು.\n\n${DISCLAIMER.kn}`
            : `I understand you're experiencing **${allSummary}**.\n\n${careTip.en}\n\nTo guide you better:\n1. How long have you had these symptoms?\n2. How severe are they (mild, moderate, or severe)?\n\nYou can also select a verified ${primarySpecialty} doctor below to check available slots.\n\n${DISCLAIMER.en}`,
      };
    }

    if (!hasDuration) {
      return {
        isEmergency: false,
        actions: [],
        recommendedDoctors: doctors,
        followUpChips: FOLLOW_UP_CHIPS.durationOnly[lang],
        reply:
          lang === "kn"
            ? `ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಲಕ್ಷಣಗಳು (${allSummary}) ಎಷ್ಟು ದಿನಗಳಿಂದ ಇವೆ?\n\nಕೆಳಗಿನ ${primarySpecialty} ವೈದ್ಯರೊಂದಿಗೆ ನೀವು ಸ್ಲಾಟ್ ನೋಡಬಹುದು.\n\n${DISCLAIMER.kn}`
            : `Thank you — I've noted the severity for your **${allSummary}**. How long have these symptoms been going on?\n\nYou can also select a verified ${primarySpecialty} doctor below.\n\n${DISCLAIMER.en}`,
      };
    }

    if (!hasSeverity) {
      return {
        isEmergency: false,
        actions: [],
        recommendedDoctors: doctors,
        followUpChips: FOLLOW_UP_CHIPS.severityOnly[lang],
        reply:
          lang === "kn"
            ? `ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಲಕ್ಷಣಗಳ (${allSummary}) ತೀವ್ರತೆ ಹೇಗಿದೆ — ಕಡಿಮೆ, ಸಾಧಾರಣ ಅಥವಾ ತೀವ್ರ?\n\nಕೆಳಗಿನ ${primarySpecialty} ವೈದ್ಯರೊಂದಿಗೆ ನೀವು ಸ್ಲಾಟ್ ನೋಡಬಹುದು.\n\n${DISCLAIMER.kn}`
            : `Thank you — I've noted the duration for your **${allSummary}**. Are your symptoms mild, moderate, or severe?\n\nYou can also select a verified ${primarySpecialty} doctor below.\n\n${DISCLAIMER.en}`,
      };
    }

    // 3d. Both duration and severity captured -> full summary & doctor recommendation
    return {
      isEmergency: false,
      actions: [
        { label: lang === "kn" ? "ಎಲ್ಲಾ ವೈದ್ಯರನ್ನು ನೋಡಿ" : "Browse All Doctors", type: "route", target: "/doctors" },
      ],
      recommendedDoctors: doctors,
      followUpChips: [],
      reply:
        lang === "kn"
          ? `ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಲಕ್ಷಣಗಳು (**${allSummary}**) ಹಾಗೂ ಅವಧಿ/ತೀವ್ರತೆಯ ಆಧಾರದ ಮೇಲೆ, ${primarySpecialty} ವಿಭಾಗದ ಪರಿಶೀಲಿತ ವೈದ್ಯರನ್ನು ಭೇಟಿಯಾಗುವುದು ಸೂಕ್ತವಾಗಿದೆ. ಅಪಾಯಿಂಟ್‌ಮೆಟ್ ಬುಕ್ ಮಾಡಲು ಕೆಳಗಿನ ವೈದ್ಯರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.\n\n${DISCLAIMER.kn}`
          : `Thank you for sharing those details. For your **${allSummary}**, consulting a verified **${primarySpecialty}** doctor is recommended. Select a doctor below to view real-time slots and book your appointment.\n\n${DISCLAIMER.en}`,
    };
  }

  // 4. Live DB-backed doctor / appointment booking intents
  if (
    lower.includes("doctor") ||
    lower.includes("book") ||
    lower.includes("appointment") ||
    lower.includes("slot") ||
    lower.includes("ವೈದ್ಯ") ||
    lower.includes("ಅಪಾಯಿಂಟ್")
  ) {
    const doctors = await fetchRecommendedDoctors(null, 4);
    return {
      isEmergency: false,
      actions: [
        { label: lang === "kn" ? "ಎಲ್ಲಾ ವೈದ್ಯರನ್ನು ನೋಡಿ" : "Browse All Doctors", type: "route", target: "/doctors" },
      ],
      recommendedDoctors: doctors,
      followUpChips: [],
      reply:
        lang === "kn"
          ? `SwiftMed ನಲ್ಲಿ ಪ್ರಸ್ತುತ ಲಭ್ಯವಿರುವ ಪರಿಶೀಲಿತ ವೈದ್ಯರು ಕೆಳಗಿದ್ದಾರೆ. ದಿನಾಂಕ ಮತ್ತು ಸಮಯವನ್ನು ಆಯ್ಕೆ ಮಾಡಲು 'ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಬುಕ್ ಮಾಡಿ' ಒತ್ತಿರಿ.`
          : `Here are verified active doctors currently available on SwiftMed. Select a doctor below to check real-time slots and book an appointment.`,
    };
  }

  if (lower.includes("hospital") || lower.includes("ಆಸ್ಪತ್ರೆ")) {
    const count = await Hospital.countDocuments({ isActive: true });
    return {
      isEmergency: false,
      actions: [
        { label: lang === "kn" ? "ಆಸ್ಪತ್ರೆಗಳನ್ನು ನೋಡಿ" : "View Hospitals", type: "route", target: "/hospitals" },
      ],
      recommendedDoctors: [],
      followUpChips: [],
      reply:
        lang === "kn"
          ? `ಪ್ರಸ್ತುತ ${count} ಪಾಲುದಾರ ಆಸ್ಪತ್ರೆಗಳು ಲಭ್ಯವಿವೆ. ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳನ್ನು ನೋಡಲು ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿರಿ.`
          : `We currently list ${count} active partner hospitals. Open the Hospitals Directory to view locations, facilities, and departments.`,
    };
  }

  if (lower.includes("prescription") || lower.includes("reminder") || lower.includes("ಔಷಧಿ")) {
    return {
      isEmergency: false,
      actions: [
        { label: lang === "kn" ? "ರೋಗಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್" : "Open Patient Portal", type: "route", target: "/patient/dashboard" },
      ],
      recommendedDoctors: [],
      followUpChips: [],
      reply:
        lang === "kn"
          ? `ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ಗಳಲ್ಲಿರುವ ಔಷಧಿಗಳ ಸಮಯ ಮತ್ತು ಸೂಚನೆಗಳನ್ನು ವೈದ್ಯರು ಬರೆದಂತೆ ಪಾಲಿಸಿ.\n\n${DISCLAIMER.kn}`
          : `Always follow the dosage, timing (before/after food), and duration written on your doctor's digital prescription. Never stop or adjust doses without consulting your doctor.\n\n${DISCLAIMER.en}`,
    };
  }

  // 5. General helpful response
  return {
    isEmergency: false,
    actions: [
      { label: lang === "kn" ? "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ" : "Find Doctors", type: "route", target: "/doctors" },
      { label: lang === "kn" ? "ಆಸ್ಪತ್ರೆಗಳು" : "Nearby Hospitals", type: "route", target: "/hospitals" },
    ],
    recommendedDoctors: [],
    followUpChips: [],
    reply:
      lang === "kn"
        ? `ನಾನು ನಿಮಗೆ ಲಕ್ಷಣಗಳ ಬಗ್ಗೆ ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ನೀಡಲು, ಪರಿಶೀಲಿತ ವೈದ್ಯರನ್ನು ಸೂಚಿಸಲು ಮತ್ತು ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.\n\n${DISCLAIMER.kn}`
        : `I can help assess your symptoms with general guidance, recommend verified doctors, and book appointments. Describe how you're feeling or tap a quick option above.\n\n${DISCLAIMER.en}`,
  };
};

/**
 * POST /api/v1/chatbot/message
 */
export const sendChatbotMessage = async (req, res, next) => {
  try {
    const { sessionId, message, language = "en", inputMode = "text" } = req.body;

    if (!sessionId || !message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        message: "sessionId and message are required.",
      });
    }

    const cleanMessage = String(message).trim();
    const lang = language === "kn" ? "kn" : "en";
    const existingConv = await ChatbotConversation.findOne({ sessionId })
      .select("messages")
      .lean();
    const result = await buildSafeResponse(
      cleanMessage,
      lang,
      existingConv?.messages || []
    );

    const conversation = await ChatbotConversation.findOneAndUpdate(
      { sessionId },
      {
        $set: {
          language: lang,
          ...(req.user?.userId ? { userId: req.user.userId } : {}),
        },
        $push: {
          messages: {
            $each: [
              {
                sender: "user",
                text: cleanMessage,
                inputMode: inputMode === "voice" ? "voice" : "text",
                timestamp: new Date(),
              },
              {
                sender: "bot",
                text: result.reply,
                inputMode: "text",
                timestamp: new Date(),
              },
            ],
          },
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      data: {
        sessionId: conversation.sessionId,
        language: lang,
        reply: result.reply,
        isEmergency: result.isEmergency,
        actions: result.actions,
        recommendedDoctors: result.recommendedDoctors || [],
        followUpChips: result.followUpChips || [],
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/chatbot/history/:sessionId
 */
export const getChatbotHistory = async (req, res, next) => {
  try {
    const conversation = await ChatbotConversation.findOne({
      sessionId: req.params.sessionId,
    }).lean();

    return res.status(200).json({
      success: true,
      data: conversation?.messages || [],
    });
  } catch (error) {
    return next(error);
  }
};
