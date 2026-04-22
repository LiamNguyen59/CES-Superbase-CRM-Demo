import { getEvents } from "./actions";
import { CalendarView } from "@/components/calendar/calendar-view";

export const metadata = {
  title: "Calendar | CRM Pro",
};

export default async function CalendarPage() {
  const initialEvents = await getEvents();

  return (
    <div className="flex flex-col h-full bg-warm-sand/30 p-6 overflow-hidden">
      <div className="mb-6 flex flex-col gap-1 shrink-0">
        <h1 className="text-[24px] font-headline font-semibold text-near-black">
          Lịch của tôi
        </h1>
        <p className="text-[14px] text-olive-gray">
          Quản lý lịch hẹn, cuộc họp và sự kiện của bạn.
        </p>
      </div>
      
      <div className="flex-1 min-h-[500px]">
        <CalendarView initialEvents={initialEvents || []} />
      </div>
    </div>
  );
}
