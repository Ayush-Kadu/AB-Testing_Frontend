import ScheduleCampaignModal, { utcToZonedWallTime } from "./ScheduleCampaignModal";

// Simulates what CampaignTable.tsx#buildInitialScheduleFromCampaign produces
// for an already-scheduled campaign, to verify the edit pre-fill + isEdit
// label without needing to log into the real app.
const mockSchedule = {
  mode: "window" as const,
  timezone: "Asia/Kolkata",
  startAt: "2026-07-28T16:45:00.000Z",
  endAt: "2026-07-28T17:00:00.000Z",
  repeat: "none" as const,
  excludeWeekends: true,
  priority: "high" as const,
};

const start = utcToZonedWallTime(new Date(mockSchedule.startAt), mockSchedule.timezone);
const end = utcToZonedWallTime(new Date(mockSchedule.endAt), mockSchedule.timezone);

export default function SchedulePreviewDev() {
  return (
    <ScheduleCampaignModal
      isOpen
      campaignName="Aadhe ghante baad ka campaign"
      isEdit
      initialSchedule={{
        timeZone: mockSchedule.timezone,
        startDate: start.date,
        startTime: start.time,
        endDateMode: "custom",
        endDate: end.date,
        endTime: end.time,
        repeat: mockSchedule.repeat,
        excludeWeekends: mockSchedule.excludeWeekends,
        priority: mockSchedule.priority,
      }}
      onClose={() => {}}
      onSchedule={(s) => console.log("schedule", s)}
    />
  );
}
