import { useEffect, useState } from "react";
import DoctorLayout from "../layouts/DoctorLayout";
import {
  getDoctorProfileApi,
  updateDoctorAvailabilityApi,
} from "../services/api";

const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function DoctorAvailabilityPage() {
  const [workingDays, setWorkingDays] = useState([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
  ]);
  const [slotDurationMinutes, setSlotDurationMinutes] = useState(15);
  const [shiftStart, setShiftStart] = useState("09:00");
  const [shiftEnd, setShiftEnd] = useState("17:00");
  const [breakStart, setBreakStart] = useState("13:00");
  const [breakEnd, setBreakEnd] = useState("14:00");
  const [consultationFee, setConsultationFee] = useState(500);
  const [followUpFee, setFollowUpFee] = useState(0);
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getDoctorProfileApi()
      .then((res) => {
        const d = res.data;
        if (!d) return;
        setConsultationFee(d.consultationFee ?? 500);
        setFollowUpFee(d.followUpFee ?? 0);
        setBio(d.bio || "");
        if (d.availability?.workingDays?.length) {
          setWorkingDays(d.availability.workingDays);
        }
        if (d.availability?.slotDurationMinutes) {
          setSlotDurationMinutes(d.availability.slotDurationMinutes);
        }
        if (d.availability?.shifts?.[0]) {
          setShiftStart(d.availability.shifts[0].start || "09:00");
          setShiftEnd(d.availability.shifts[0].end || "17:00");
        }
        if (d.availability?.breaks?.[0]) {
          setBreakStart(d.availability.breaks[0].start || "13:00");
          setBreakEnd(d.availability.breaks[0].end || "14:00");
        }
      })
      .catch(() => setError("Failed to load doctor availability."))
      .finally(() => setLoading(false));
  }, []);

  const toggleDay = (day) => {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    setSaving(true);
    try {
      await updateDoctorAvailabilityApi({
        consultationFee: Number(consultationFee),
        followUpFee: Number(followUpFee),
        bio,
        availability: {
          workingDays,
          slotDurationMinutes: Number(slotDurationMinutes),
          shifts: [{ start: shiftStart, end: shiftEnd }],
          breaks: [{ start: breakStart, end: breakEnd, label: "Lunch Break" }],
        },
      });
      setMsg("Availability schedule and consultation fees saved.");
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to update availability."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DoctorLayout title="Availability & Fees">
      {loading ? (
        <p className="text-body-md text-on-surface-variant">
          Loading schedule...
        </p>
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-6"
        >
          {msg && (
            <div className="rounded-md bg-accent-container text-on-accent-container px-4 py-3 text-body-md">
              {msg}
            </div>
          )}
          {error && (
            <div className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md">
              {error}
            </div>
          )}

          <div>
            <span className="font-label text-label-lg block mb-2">
              Working Days
            </span>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const active = workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3.5 py-2 rounded-md font-label text-label-md ${
                      active
                        ? "bg-primary text-on-primary"
                        : "border border-outline-variant text-on-surface-variant"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Shift Start</span>
              <input type="time" value={shiftStart} onChange={(e) => setShiftStart(e.target.value)} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Shift End</span>
              <input type="time" value={shiftEnd} onChange={(e) => setShiftEnd(e.target.value)} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Break Start</span>
              <input type="time" value={breakStart} onChange={(e) => setBreakStart(e.target.value)} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Break End</span>
              <input type="time" value={breakEnd} onChange={(e) => setBreakEnd(e.target.value)} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Slot (mins)</span>
              <input type="number" min={5} max={120} value={slotDurationMinutes} onChange={(e) => setSlotDurationMinutes(e.target.value)} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">
                Consultation Fee (INR)
              </span>
              <input type="number" min={0} value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">
                Follow-up Fee (INR)
              </span>
              <input type="number" min={0} value={followUpFee} onChange={(e) => setFollowUpFee(e.target.value)} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Professional Bio</span>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Schedule & Fees"}
          </button>
        </form>
      )}
    </DoctorLayout>
  );
}
