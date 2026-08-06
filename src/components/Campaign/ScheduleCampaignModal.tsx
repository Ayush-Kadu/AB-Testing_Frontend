// ============================================================================
// Schedule Campaign modal.
//
// Opens from the Campaigns table's row action menu ("Schedule") once a
// campaign already exists / has been designed. Collects a full schedule
// config (timezone, start, end, repeat cadence, exclude-weekends, priority)
// and hands it back via onSchedule() as a SchedulePayload (the raw
// CampaignSchedule form fields plus startAtUtc/endAtUtc, resolved from the
// selected IANA timeZone to true UTC instants for display purposes).
//
// Wired to the backend: CampaignTable.tsx#handleScheduleSubmit maps this
// payload onto the shape campaignSchedule.service.js#buildScheduleFromInput
// expects (timeZone -> timezone, excludeWeekends -> excludeweekends,
// endDateMode "never"/"custom" -> mode "exact"/"window") and calls
// POST/PUT /api/v2/campaign-schedule/:campaignId. The background scheduler
// (urlpt-api/src/scheduler/campaignScheduler.js) picks up due schedules and
// flips isActive/status, which is what getScripts already keys off of —
// note getScripts does not itself read schedule.* (e.g. a "window" mode's
// endAt is stored but nothing currently un-publishes a campaign once the
// window closes).
// ============================================================================
import { forwardRef, useEffect, useMemo, useState } from "react";
import { Calendar, Clock, ChevronDown, Check } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./ScheduleCampaignModal.css";
import { pushNotificationService } from "../../services/pushNotification.service";

export type RepeatCadence = "none" | "daily" | "weekly" | "monthly";
export type CampaignPriority = "low" | "medium" | "high";

export interface CampaignSchedule {
  timeZone: string;
  startDate: string; // "YYYY-MM-DD"
  startTime: string; // "HH:MM" (24h)
  endDateMode: "never" | "custom";
  endDate: string | null;
  endTime: string | null;
  repeat: RepeatCadence;
  excludeWeekends: boolean;
  priority: CampaignPriority;
}

// What actually gets handed to the backend: the raw form fields (for display/editing
// later) plus the start/end resolved to true UTC instants, so scriptControllers.js can
// compare against `now` without needing to redo IANA timezone math itself.
export interface SchedulePayload extends CampaignSchedule {
  startAtUtc: string; // ISO instant
  endAtUtc: string | null; // ISO instant, or null when endDateMode is "never"

  // Whether the user wants a browser reminder before the campaign starts
  notifyBeforeStart: boolean;
}

interface ScheduleCampaignModalProps {
  isOpen: boolean;
  campaignName?: string;
  initialSchedule?: Partial<CampaignSchedule>;
  isEdit?: boolean;
  onClose: () => void;
  onSchedule: (schedule: SchedulePayload) => void;
}

// IANA zone id + a short display name. GMT offsets are NOT hardcoded here because
// they shift with DST — buildTimeZoneOptions() below computes the real offset for
// the campaign's selected start date instead.
const TIME_ZONE_CITIES: { value: string; city: string }[] = [
  { value: "UTC", city: "UTC" },
  { value: "Asia/Kolkata", city: "India" },
  
];

// Offset (in minutes, UTC - local, e.g. +330 for GMT+05:30) of `timeZone` at `date`.
function getUtcOffsetMinutes(timeZone: string, date: Date): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts: Record<string, string> = {};
  for (const part of dtf.formatToParts(date)) {
    if (part.type !== "literal") parts[part.type] = part.value;
  }
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

function formatUtcOffset(minutes: number): string {
  const sign = minutes >= 0 ? "+" : "-";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60).toString().padStart(2, "0");
  const m = (abs % 60).toString().padStart(2, "0");
  return `GMT${sign}${h}:${m}`;
}

// Converts a wall-clock date/time as observed in `timeZone` into the true UTC instant.
function zonedWallTimeToUtc(dateIso: string, hhmm: string, timeZone: string): Date {
  const naive = new Date(`${dateIso}T${hhmm}:00Z`);
  const offsetMinutes = getUtcOffsetMinutes(timeZone, naive);
  return new Date(naive.getTime() - offsetMinutes * 60000);
}

// The inverse of zonedWallTimeToUtc: given a UTC instant (as stored on the
// backend's schedule.startAt/endAt), reads what the wall-clock date/time was
// in `timeZone` at that instant — used to pre-fill the form when editing an
// existing schedule, so the fields show what was actually saved instead of
// defaulting back to "today, 10:00 AM".
export function utcToZonedWallTime(utcInstant: Date, timeZone: string): { date: string; time: string } {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  const parts: Record<string, string> = {};
  for (const part of dtf.formatToParts(utcInstant)) {
    if (part.type !== "literal") parts[part.type] = part.value;
  }
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

function buildSchedulePayload(
  schedule: CampaignSchedule,
  notifyBeforeStart: boolean
): SchedulePayload {
  const startAtUtc = zonedWallTimeToUtc(schedule.startDate, schedule.startTime, schedule.timeZone).toISOString();
  const endAtUtc =
    schedule.endDateMode === "custom" && schedule.endDate && schedule.endTime
      ? zonedWallTimeToUtc(schedule.endDate, schedule.endTime, schedule.timeZone).toISOString()
      : null;
  return {
  ...schedule,
  startAtUtc,
  endAtUtc,
  notifyBeforeStart,
};
}

// Offsets shift with DST, so the label is computed relative to the campaign's own
// start date rather than hardcoded, and the list is sorted by that offset.
function buildTimeZoneOptions(referenceDate: Date): { value: string; label: string }[] {
  return TIME_ZONE_CITIES.map(({ value, city }) => {
    const offsetMinutes = getUtcOffsetMinutes(value, referenceDate);
    return {
      value,
      offsetMinutes,
      label: `${city} (${formatUtcOffset(offsetMinutes)})`,
    };
  })
    .sort((a, b) => a.offsetMinutes - b.offsetMinutes)
    .map(({ value, label }) => ({ value, label }));
}

const REPEAT_OPTIONS: { value: RepeatCadence; label: string }[] = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const PRIORITY_OPTIONS: { value: CampaignPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultSchedule(): CampaignSchedule {
  return {
    timeZone: "UTC",
    startDate: todayIso(),
    startTime: "10:00",
    endDateMode: "never",
    endDate: null,
    endTime: null,
    repeat: "none",
    excludeWeekends: false,
    priority: "medium",
  };
}

function formatDateLabel(iso: string): string {
  if (!iso) return "Select date";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "Select date";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatTimeLabel(hhmm: string): string {
  if (!hhmm) return "Select time";
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

// react-datepicker hands back a Date built from the calendar UI in the browser's local
// time — read it with local getters (not toISOString, which converts to UTC and can
// shift the date by a day depending on the browser's own offset).
function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toHHMM(date: Date): string {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function parseIsoDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseHHMM(hhmm: string | null | undefined): Date | null {
  if (!hhmm) return null;
  const d = new Date(`2000-01-01T${hhmm}:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

const pillClass =
  "relative flex items-center gap-2 rounded-full border border-blue-500/40 bg-[#0d1330] px-4 py-2.5 text-sm text-white shadow-[0_0_14px_rgba(59,130,246,0.18)] transition-colors hover:border-blue-400/70";

interface PillTriggerProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}

const PillTrigger = forwardRef<HTMLButtonElement, PillTriggerProps>(
  ({ icon, label, onClick, disabled }, ref) => (
    <button
      type="button"
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      className={`${pillClass} w-full justify-between text-left disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <span className="flex flex-1 items-center gap-2 truncate">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      <ChevronDown size={14} className="text-blue-400 shrink-0" />
    </button>
  )
);
PillTrigger.displayName = "PillTrigger";

const ScheduleCampaignModal: React.FC<ScheduleCampaignModalProps> = ({
  isOpen,
  campaignName,
  initialSchedule,
  isEdit = false,
  onClose,
  onSchedule,
  }) => {
  const [schedule, setSchedule] = useState<CampaignSchedule>({ ...defaultSchedule(), ...initialSchedule });
  const [repeatOpen, setRepeatOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notifyBeforeStart, setNotifyBeforeStart] = useState(false);

  // Offsets shift with DST, so recompute (and re-sort) whenever the campaign's own
  // start date changes rather than showing a fixed offset that can go stale.
  const timeZoneOptions = useMemo(() => {
    const referenceDate = schedule.startDate ? new Date(`${schedule.startDate}T12:00:00Z`) : new Date();
    return buildTimeZoneOptions(Number.isNaN(referenceDate.getTime()) ? new Date() : referenceDate);
  }, [schedule.startDate]);

  useEffect(() => {
    if (isOpen) {
      setSchedule({ ...defaultSchedule(), ...initialSchedule });
      setErrors({});
      setRepeatOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const update = <K extends keyof CampaignSchedule>(field: K, value: CampaignSchedule[K]) => {
    setSchedule((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!schedule.startDate) next.startDate = "Start date is required.";
    if (!schedule.startTime) next.startTime = "Start time is required.";

    // Comparisons are done in the campaign's selected timeZone, not the browser's
    // local timezone — a schedule for "10:00 AM India" must be judged against
    // India's clock, regardless of where the person filling this form sits.
    let startInstant: Date | null = null;
    if (schedule.startDate && schedule.startTime) {
      startInstant = zonedWallTimeToUtc(schedule.startDate, schedule.startTime, schedule.timeZone);
      if (startInstant.getTime() < Date.now()) {
        next.startDate = next.startDate || "Start date/time must be in the future.";
      }
    }

    if (schedule.endDateMode === "custom") {
      if (!schedule.endDate) next.endDate = "End date is required.";
      if (!schedule.endTime) next.endTime = "End time is required.";

      if (startInstant && schedule.endDate && schedule.endTime) {
        const endInstant = zonedWallTimeToUtc(schedule.endDate, schedule.endTime, schedule.timeZone);
        if (endInstant.getTime() <= startInstant.getTime()) {
          next.endDate = "End must be after the start date/time.";
        }
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

 const handleSchedule = async () => {
  if (!validate()) return;

  let reminderEnabled = false;

  if (notifyBeforeStart) {
    // Scheduling must succeed even if the reminder opt-in fails (missing
    // VAPID key, permission denied, unsupported browser, network error,
    // etc.) — reminders are an add-on to scheduling, not a prerequisite.
    try {
      reminderEnabled =
        await pushNotificationService.initialize();
    } catch (error) {
      console.error("Failed to enable reminder notifications:", error);
      reminderEnabled = false;
    }
  }

  const payload = buildSchedulePayload(
    schedule,
    reminderEnabled
  );

 onSchedule(payload);
};

  const selectedRepeatLabel = REPEAT_OPTIONS.find((o) => o.value === schedule.repeat)?.label ?? "Select";

  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center overflow-y-auto py-8">
      <div className="fixed inset-0 bg-black/70" onClick={onClose} />
      <div
        className="relative w-full max-w-[460px] rounded-3xl border border-blue-500/30 bg-gradient-to-b from-[#0b0f24] to-[#05070f] p-8 shadow-[0_0_60px_rgba(37,99,235,0.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-1 text-center text-2xl font-extrabold text-white">
          {isEdit ? "Edit Schedule" : "Schedule Campaign"}
        </h2>
        {campaignName && (
          <p className="mb-6 text-center text-sm text-gray-400">{campaignName}</p>
        )}
        {!campaignName && <div className="mb-6" />}

        <div className="space-y-5">
          {/* Time Zone */}
          <div className={`${pillClass} justify-between`}>
            <span className="text-gray-400">Time Zone:</span>
            <select
              value={schedule.timeZone}
              onChange={(e) => update("timeZone", e.target.value)}
              className="flex-1 appearance-none bg-transparent text-right text-blue-400 outline-none [&>option]:bg-[#0d1330] [&>option]:text-white"
            >
              {timeZoneOptions.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="text-blue-400" />
          </div>

          {/* Start Date / Start Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="mb-1.5 text-sm text-gray-300">Start Date</p>
              <DatePicker
                selected={parseIsoDate(schedule.startDate)}
                onChange={(date) => date && update("startDate", toIsoDate(date))}
                dateFormat="MMM d, yyyy"
                popperPlacement="bottom-start"
                popperClassName="schedule-datepicker-popper"
                calendarClassName="schedule-datepicker"
                showPopperArrow={false}
                customInput={
                  <PillTrigger
                    icon={<Calendar size={16} className="text-blue-400 shrink-0" />}
                    label={formatDateLabel(schedule.startDate)}
                  />
                }
              />
              {errors.startDate && <p className="mt-1 text-xs text-red-400">{errors.startDate}</p>}
            </div>
            <div>
              <p className="mb-1.5 text-sm text-gray-300">Start Time</p>
              <DatePicker
                selected={parseHHMM(schedule.startTime)}
                onChange={(date) => date && update("startTime", toHHMM(date))}
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={5}
                timeCaption="Time"
                dateFormat="h:mm aa"
                popperPlacement="bottom-start"
                popperClassName="schedule-datepicker-popper"
                calendarClassName="schedule-datepicker"
                showPopperArrow={false}
                customInput={
                  <PillTrigger
                    icon={<Clock size={16} className="text-blue-400 shrink-0" />}
                    label={formatTimeLabel(schedule.startTime)}
                  />
                }
              />
              {errors.startTime && <p className="mt-1 text-xs text-red-400">{errors.startTime}</p>}
            </div>
          </div>

          {/* End Date */}
          <div>
            <p className="mb-2 text-sm text-gray-300">End Date</p>
            <div className="mb-3 flex items-center gap-6">
              <button
                type="button"
                onClick={() => update("endDateMode", "never")}
                className="flex items-center gap-2 text-sm text-white"
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                    schedule.endDateMode === "never" ? "border-blue-500 bg-blue-500" : "border-gray-500"
                  }`}
                >
                  {schedule.endDateMode === "never" && <Check size={12} className="text-white" />}
                </span>
                Never
              </button>
              <button
                type="button"
                onClick={() => update("endDateMode", "custom")}
                className="flex items-center gap-2 text-sm text-white"
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                    schedule.endDateMode === "custom" ? "border-blue-500 bg-blue-500" : "border-gray-500"
                  }`}
                >
                  {schedule.endDateMode === "custom" && <Check size={12} className="text-white" />}
                </span>
                Set end date
              </button>
            </div>

            {schedule.endDateMode === "custom" ? (
              <div className="grid grid-cols-2 gap-4">
                <DatePicker
                  selected={parseIsoDate(schedule.endDate)}
                  onChange={(date) => date && update("endDate", toIsoDate(date))}
                  dateFormat="MMM d, yyyy"
                  popperPlacement="bottom-start"
                  popperClassName="schedule-datepicker-popper"
                  calendarClassName="schedule-datepicker"
                  showPopperArrow={false}
                  customInput={
                    <PillTrigger
                      icon={<Calendar size={16} className="text-blue-400 shrink-0" />}
                      label={formatDateLabel(schedule.endDate || "")}
                    />
                  }
                />
                <DatePicker
                  selected={parseHHMM(schedule.endTime)}
                  onChange={(date) => date && update("endTime", toHHMM(date))}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={5}
                  timeCaption="Time"
                  dateFormat="h:mm aa"
                  popperPlacement="bottom-start"
                  popperClassName="schedule-datepicker-popper"
                  calendarClassName="schedule-datepicker"
                  showPopperArrow={false}
                  customInput={
                    <PillTrigger
                      icon={<Clock size={16} className="text-blue-400 shrink-0" />}
                      label={formatTimeLabel(schedule.endTime || "")}
                    />
                  }
                />
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-full border border-gray-700 bg-[#0b0e1c] px-4 py-2.5 text-sm text-gray-500 opacity-50">
                <Calendar size={16} className="shrink-0" />
                <span>No end date</span>
              </div>
            )}
            {(errors.endDate || errors.endTime) && (
              <p className="mt-1 text-xs text-red-400">{errors.endDate || errors.endTime}</p>
            )}
          </div>

          {/* Repeat */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setRepeatOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-full border border-blue-500 bg-transparent px-4 py-2.5 text-sm text-white shadow-[0_0_14px_rgba(59,130,246,0.35)]"
            >
              <span>{selectedRepeatLabel}</span>
              <ChevronDown size={16} className={`text-blue-400 transition-transform ${repeatOpen ? "rotate-180" : ""}`} />
            </button>
            {repeatOpen && (
              <div className="absolute z-10 mt-2 w-full overflow-hidden rounded-2xl border border-gray-700 bg-[#141a33] shadow-xl">
                {REPEAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      update("repeat", opt.value);
                      setRepeatOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-white/5 ${
                      schedule.repeat === opt.value ? "text-blue-400" : "text-gray-300"
                    }`}
                  >
                    {opt.label}
                    {schedule.repeat === opt.value && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Advanced Options */}
          <div>
            <button
              type="button"
              onClick={() => setAdvancedOpen((v) => !v)}
              className="flex items-center gap-2 text-sm text-white"
            >
              <ChevronDown size={16} className={`text-blue-400 transition-transform ${advancedOpen ? "rotate-180" : ""}`} />
              Advanced Options
            </button>

            {advancedOpen && (
              <div className="mt-3 space-y-4 rounded-2xl border border-gray-700/70 bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white">Exclude Weekends</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={schedule.excludeWeekends}
                    onClick={() => update("excludeWeekends", !schedule.excludeWeekends)}
                    className={`relative h-6 w-11 overflow-hidden rounded-full transition-colors ${
                      schedule.excludeWeekends ? "bg-blue-500" : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        schedule.excludeWeekends ? "translate-x-[20px]" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <span className="mb-1.5 block text-sm text-white">Campaign Priority</span>
                  <div className="relative flex items-center rounded-full border border-gray-700 bg-[#0b0e1c] px-4 py-2.5">
                    <select
                      value={schedule.priority}
                      onChange={(e) => update("priority", e.target.value as CampaignPriority)}
                      className="w-full appearance-none bg-transparent text-sm text-white outline-none [&>option]:bg-[#0d1330]"
                    >
                      {PRIORITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-4 text-blue-400" />
                  </div>
                  <p className="mt-1.5 text-xs text-gray-500">
                    Used to decide which campaign shows if more than one is scheduled for the same visitor at once.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <input
            id="notifyBeforeStart"
            type="checkbox"
            checked={notifyBeforeStart}
            onChange={(e) => setNotifyBeforeStart(e.target.checked)}
            className="h-4 w-4 rounded"
          />

          <label
            htmlFor="notifyBeforeStart"
            className="text-sm text-gray-300"
          >
            Notify me 5 minutes before this campaign goes live
          </label>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-gray-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSchedule}
            className="flex-1 rounded-full bg-blue-600 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.6)] transition-colors hover:bg-blue-500"
          >
            {isEdit ? "Update Schedule" : "Schedule"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScheduleCampaignModal;
