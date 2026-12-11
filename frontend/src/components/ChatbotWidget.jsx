import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  createAppointmentApi,
  getDoctorSlotsApi,
  sendChatbotMessageApi,
} from "../services/api";

const QUICK_REPLIES = {
  en: [
    "Find Doctors",
    "Nearby Hospitals",
    "I have fever and headache",
    "Appointment Assistance",
    "Prescription Explanation",
    "Emergency Assistance",
  ],
  kn: [
    "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ",
    "ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳು",
    "ನನಗೆ ಜ್ವರ ಮತ್ತು ತಲೆನೋವು ಇದೆ",
    "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸಹಾಯ",
    "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ವಿವರಣೆ",
    "ತುರ್ತು ಸಹಾಯ",
  ],
};

const WELCOME_MSG = {
  en: "Namaskara! I am SwiftMed AI Assistant. Describe your symptoms for general guidance, find verified doctors, book real-time appointment slots, or reach emergency help.",
  kn: "ನಮಸ್ಕಾರ! ನಾನು SwiftMed AI ಸಹಾಯಕ. ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಮಾಹಿತಿಗಾಗಿ ನಿಮ್ಮ ಲಕ್ಷಣಗಳನ್ನು ತಿಳಿಸಿ, ಪರಿಶೀಲಿತ ವೈದ್ಯರನ್ನು ಹುಡುಕಿ, ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸ್ಲಾಟ್ ಬುಕ್ ಮಾಡಿ ಅಥವಾ ತುರ್ತು ಸಹಾಯ ಪಡೆಯಿರಿ.",
};

const getDefaultBookingDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
};

const getTodayDate = () => new Date().toISOString().split("T")[0];

export default function ChatbotWidget() {
  const { isAuthenticated, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState("en");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([]);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState(getDefaultBookingDate);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [bookingReason, setBookingReason] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const navigate = useNavigate();

  const sessionId = useMemo(() => {
    const existing = sessionStorage.getItem("swiftmed_chat_session");
    if (existing) return existing;
    const id = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    sessionStorage.setItem("swiftmed_chat_session", id);
    return id;
  }, []);

  const loadSlotsForDoctor = async (doctorId, dateStr) => {
    setSlotsLoading(true);
    setSlotsError("");
    setSelectedSlot("");
    try {
      const res = await getDoctorSlotsApi(doctorId, dateStr);
      setSlots(res.data?.slots || []);
    } catch (err) {
      setSlots([]);
      setSlotsError(
        err?.response?.data?.message ||
          (language === "kn"
            ? "ಲಭ್ಯವಿರುವ ಸ್ಲಾಟ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
            : "Could not load available slots for this date.")
      );
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleSelectDoctorForBooking = (doctor) => {
    if (!isAuthenticated || user?.role !== "patient") {
      setBookingDoctor(null);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text:
            language === "kn"
              ? `${doctor.name} (${doctor.specialization}) ಅವರೊಂದಿಗೆ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ದಯವಿಟ್ಟು ಮೊದಲು ರೋಗಿಯಾಗಿ ಲಾಗಿನ್ ಆಗಿ.`
              : `Please sign in as a Patient to view personal booking and confirm an appointment with ${doctor.name} (${doctor.specialization}).`,
          actions: [
            {
              label: language === "kn" ? "ರೋಗಿ ಲಾಗಿನ್" : "Patient Login",
              type: "route",
              target: "/login",
            },
            {
              label: language === "kn" ? "ಖಾತೆ ತೆರೆಯಿರಿ" : "Register",
              type: "route",
              target: "/register",
            },
          ],
        },
      ]);
      return;
    }

    const lastUserMsg = [...messages].reverse().find((m) => m.sender === "user");
    const defaultDate = getDefaultBookingDate();
    setBookingDoctor(doctor);
    setBookingDate(defaultDate);
    setBookingReason(lastUserMsg?.text || "");
    setBookingError("");
    loadSlotsForDoctor(doctor._id, defaultDate);
  };

  const handleConfirmBooking = async () => {
    if (!bookingDoctor || !bookingDate || !selectedSlot || submittingBooking) {
      return;
    }
    setSubmittingBooking(true);
    setBookingError("");
    try {
      const res = await createAppointmentApi({
        doctorId: bookingDoctor._id,
        appointmentDate: bookingDate,
        timeSlot: selectedSlot,
        reason: bookingReason.trim() || "Chatbot-assisted consultation",
      });
      const appt = res.data?.appointment;
      const bookedDoc = bookingDoctor;
      setBookingDoctor(null);
      setSelectedSlot("");
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text:
            language === "kn"
              ? `ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದೃಢೀಕರಿಸಲಾಗಿದೆ!\n• ಬುಕಿಂಗ್ ಕೋಡ್: ${appt?.bookingCode}\n• ವೈದ್ಯರು: ${bookedDoc.name} (${bookedDoc.specialization})\n• ಆಸ್ಪತ್ರೆ: ${bookedDoc.hospitalName}\n• ದಿನಾಂಕ ಮತ್ತು ಸಮಯ: ${bookingDate} @ ${selectedSlot}\n• ಶುಲ್ಕ: ₹${bookedDoc.consultationFee}`
              : `Appointment Confirmed!\n• Booking Code: ${appt?.bookingCode}\n• Doctor: ${bookedDoc.name} (${bookedDoc.specialization})\n• Hospital: ${bookedDoc.hospitalName}\n• Date & Time: ${bookingDate} @ ${selectedSlot}\n• Consultation Fee: ₹${bookedDoc.consultationFee}`,
          actions: [
            {
              label:
                language === "kn"
                  ? "ನನ್ನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು"
                  : "View My Appointments",
              type: "route",
              target: "/patient/dashboard",
            },
            {
              label:
                language === "kn" ? "ಬಿಲ್ ಪಾವತಿಸಿ" : "Go to Billing",
              type: "route",
              target: "/patient/billing",
            },
          ],
        },
      ]);
    } catch (err) {
      setBookingError(
        err?.response?.data?.message ||
          (language === "kn"
            ? "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
            : "Failed to book appointment. Please try another slot.")
      );
    } finally {
      setSubmittingBooking(false);
    }
  };

  const sendMessage = async (text, inputMode = "text") => {
    const trimmed = String(text || "").trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { sender: "user", text: trimmed }]);
    setInput("");
    setSending(true);

    try {
      const res = await sendChatbotMessageApi({
        sessionId,
        message: trimmed,
        language,
        inputMode,
      });
      const payload = res.data;
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: payload.reply,
          isEmergency: payload.isEmergency,
          actions: payload.actions || [],
          recommendedDoctors: payload.recommendedDoctors || [],
          followUpChips: payload.followUpChips || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text:
            language === "kn"
              ? "ಕ್ಷಮಿಸಿ, ಸಂಪರ್ಕದಲ್ಲಿ ತೊಂದರೆಯಾಗಿದೆ. ತುರ್ತು ಪರಿಸ್ಥಿತಿಗೆ ದಯವಿಟ್ಟು 112 ಗೆ ಕರೆ ಮಾಡಿ."
              : "Sorry, I could not reach the assistant right now. For emergencies, please call 112.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Voice input is not supported in this browser. Please type your message.",
        },
      ]);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === "kn" ? "kn-IN" : "en-IN";
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        sendMessage(transcript, "voice");
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50">
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[80vh] sm:max-h-[580px] bg-surface rounded-xl border border-outline-variant shadow-xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-primary text-on-primary px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-xl">smart_toy</span>
              <div>
                <p className="font-headline text-label-lg leading-none">
                  SwiftMed AI
                </p>
                <p className="text-[11px] text-on-primary/80">
                  EN / ಕನ್ನಡ Assistant
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setLanguage((prev) => (prev === "en" ? "kn" : "en"))
                }
                className="px-2.5 py-1 rounded-full bg-surface/20 text-on-primary text-label-sm font-label hover:bg-surface/30"
              >
                {language === "en" ? "ಕನ್ನಡ" : "English"}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chatbot"
                className="p-1 rounded-md hover:bg-surface/20"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface-container-low">
            <div className="p-3 rounded-lg bg-surface border border-outline-variant text-body-md text-on-surface">
              {WELCOME_MSG[language]}
            </div>

            {/* Quick Reply Chips */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_REPLIES[language].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-label hover:opacity-90"
                >
                  {chip}
                </button>
              ))}
            </div>

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-lg text-body-md whitespace-pre-line ${
                    msg.sender === "user"
                      ? "bg-primary text-on-primary"
                      : msg.isEmergency
                      ? "bg-emergency-container text-on-emergency-container border border-emergency/40"
                      : "bg-surface border border-outline-variant text-on-surface"
                  }`}
                >
                  {msg.text}
                </div>
                {msg.followUpChips?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {msg.followUpChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => sendMessage(chip)}
                        className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container text-label-sm font-label hover:opacity-90"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}

                {msg.recommendedDoctors?.length > 0 && (
                  <div className="w-full mt-2 space-y-2">
                    {msg.recommendedDoctors.map((doc) => (
                      <div
                        key={doc._id}
                        className="p-2.5 rounded-lg bg-surface border border-outline-variant shadow-xs flex flex-col gap-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-headline text-label-lg text-on-surface leading-tight">
                              {doc.name}
                            </p>
                            <p className="font-label text-label-sm text-primary">
                              {doc.specialization}
                            </p>
                          </div>
                          <span className="font-mono text-label-sm text-on-surface bg-surface-container-low px-2 py-0.5 rounded">
                            &#8377;{doc.consultationFee}
                          </span>
                        </div>
                        <p className="text-[11px] text-on-surface-variant">
                          {doc.hospitalName}
                          {doc.city ? `, ${doc.city}` : ""}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleSelectDoctorForBooking(doc)}
                          className="self-start px-3 py-1 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm"
                        >
                          {language === "kn"
                            ? "ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಬುಕ್ ಮಾಡಿ"
                            : "Select & Book"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {msg.actions?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {msg.actions.map((act, aIdx) =>
                      act.type === "tel" ? (
                        <a
                          key={aIdx}
                          href={act.target}
                          className="px-3 py-1 rounded-md bg-emergency text-on-emergency font-label text-label-sm"
                        >
                          {act.label}
                        </a>
                      ) : (
                        <button
                          key={aIdx}
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            navigate(act.target);
                          }}
                          className="px-3 py-1 rounded-md bg-primary-container text-on-primary-container font-label text-label-sm"
                        >
                          {act.label}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}

            {bookingDoctor && (
              <div className="p-3 rounded-lg bg-surface border border-primary/40 shadow-sm space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-headline text-label-lg text-primary">
                      {language === "kn"
                        ? "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಿ"
                        : "Book Appointment"}
                    </p>
                    <p className="text-label-sm text-on-surface font-medium">
                      {bookingDoctor.name} &middot; {bookingDoctor.specialization}
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      {bookingDoctor.hospitalName} &bull; &#8377;
                      {bookingDoctor.consultationFee}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingDoctor(null)}
                    aria-label="Close booking panel"
                    className="p-1 text-on-surface-variant hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-base">
                      close
                    </span>
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-label text-on-surface-variant mb-1">
                    {language === "kn" ? "ದಿನಾಂಕ ಆಯ್ಕೆ ಮಾಡಿ" : "Select Date"}
                  </label>
                  <input
                    type="date"
                    min={getTodayDate()}
                    value={bookingDate}
                    onChange={(e) => {
                      const nextDate = e.target.value;
                      setBookingDate(nextDate);
                      if (nextDate) {
                        loadSlotsForDoctor(bookingDoctor._id, nextDate);
                      }
                    }}
                    className="w-full px-2.5 py-1.5 rounded-md border border-outline-variant text-body-sm bg-surface"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-label text-on-surface-variant mb-1">
                    {language === "kn" ? "ಲಭ್ಯವಿರುವ ಸಮಯ" : "Available Slots"}
                  </p>
                  {slotsLoading ? (
                    <p className="text-label-sm text-on-surface-variant">
                      {language === "kn"
                        ? "ಸ್ಲಾಟ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ..."
                        : "Loading slots..."}
                    </p>
                  ) : slotsError ? (
                    <p className="text-label-sm text-emergency">{slotsError}</p>
                  ) : slots.length === 0 ? (
                    <p className="text-label-sm text-on-surface-variant">
                      {language === "kn"
                        ? "ಈ ದಿನಾಂಕದಂದು ಯಾವುದೇ ಸ್ಲಾಟ್‌ಗಳು ಲಭ್ಯವಿಲ್ಲ."
                        : "No slots available on this date."}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                      {slots.map((s) => (
                        <button
                          key={s.time}
                          type="button"
                          disabled={!s.available}
                          onClick={() => setSelectedSlot(s.time)}
                          className={`px-2 py-1 rounded text-[11px] font-label border ${
                            selectedSlot === s.time
                              ? "bg-primary text-on-primary border-primary"
                              : s.available
                              ? "bg-surface-container-low text-on-surface border-outline-variant hover:border-primary"
                              : "bg-surface-container-low text-on-surface-variant/40 border-outline-variant/40 line-through cursor-not-allowed"
                          }`}
                        >
                          {s.time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {selectedSlot && (
                  <div className="p-2.5 rounded-md bg-primary-container/50 border border-primary/30 space-y-2">
                    <p className="text-[11px] font-label text-on-surface">
                      {language === "kn"
                        ? `ದೃಢೀಕರಿಸಿ: ${bookingDoctor.name} (${bookingDate} @ ${selectedSlot}) - ₹${bookingDoctor.consultationFee}`
                        : `Confirm Booking: ${bookingDoctor.name} on ${bookingDate} at ${selectedSlot} (Fee: ₹${bookingDoctor.consultationFee})`}
                    </p>
                    {bookingError && (
                      <p className="text-label-sm text-emergency">
                        {bookingError}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={submittingBooking}
                        onClick={handleConfirmBooking}
                        className="flex-1 px-3 py-1.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm disabled:opacity-50"
                      >
                        {submittingBooking
                          ? language === "kn"
                            ? "ಬುಕ್ ಆಗುತ್ತಿದೆ..."
                            : "Booking..."
                          : language === "kn"
                          ? "ದೃಢೀಕರಿಸಿ ಮತ್ತು ಬುಕ್ ಮಾಡಿ"
                          : "Confirm & Book"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedSlot("")}
                        className="px-3 py-1.5 rounded-md border border-outline-variant font-label text-label-sm"
                      >
                        {language === "kn" ? "ರದ್ದು" : "Cancel"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {sending && (
              <p className="text-label-md text-on-surface-variant">Typing...</p>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-surface border-t border-outline-variant flex items-center gap-2"
          >
            <button
              type="button"
              onClick={startVoiceInput}
              aria-label="Voice input"
              className={`p-2 rounded-md border border-outline-variant ${
                listening
                  ? "bg-emergency text-on-emergency"
                  : "text-primary hover:bg-primary-container"
              }`}
            >
              <span className="material-symbols-outlined text-lg">mic</span>
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === "kn"
                  ? "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ..."
                  : "Ask SwiftMed AI..."
              }
              className="flex-1 px-3 py-2 rounded-md border border-outline-variant text-body-md focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              aria-label="Send message"
              className="p-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-lg">send</span>
            </button>
          </form>

          <div className="px-3 py-1.5 bg-surface-container-low border-t border-outline-variant text-[10px] text-on-surface-variant text-center">
            Does not diagnose or prescribe. Call 112 for emergencies.
          </div>
        </div>
      )}

      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open SwiftMed AI Assistant"
        className="w-14 h-14 rounded-full bg-primary text-on-primary shadow-lg hover:bg-primary-hover flex items-center justify-center transition-transform hover:scale-105 ml-auto"
      >
        <span className="material-symbols-outlined text-2xl">
          {open ? "close" : "chat"}
        </span>
      </button>
    </div>
  );
}
