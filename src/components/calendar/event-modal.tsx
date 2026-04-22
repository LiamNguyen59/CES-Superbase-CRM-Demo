"use client";

import { useState, useEffect } from "react";
import { CalendarEvent, createEvent, updateEvent, deleteEvent } from "@/app/(dashboard)/calendar/actions";
import { format, parseISO } from "date-fns";

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  event: CalendarEvent | null;
}

export function EventModal({ isOpen, onClose, selectedDate, event }: EventModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [color, setColor] = useState("blue");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (event) {
        setTitle(event.title);
        setDescription(event.description || "");
        setStartTime(format(parseISO(event.start_time), "HH:mm"));
        setEndTime(format(parseISO(event.end_time), "HH:mm"));
        setColor(event.color || "blue");
      } else if (selectedDate) {
        setTitle("");
        setDescription("");
        setStartTime("09:00");
        setEndTime("10:00");
        setColor("blue");
      }
    }
  }, [isOpen, event, selectedDate]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const baseDateStr = format(selectedDate || new Date(), "yyyy-MM-dd");
      const startIso = new Date(`${baseDateStr}T${startTime}:00`).toISOString();
      const endIso = new Date(`${baseDateStr}T${endTime}:00`).toISOString();

      const eventData = { title, description, start_time: startIso, end_time: endIso, color };

      if (event) {
        await updateEvent(event.id, eventData);
      } else {
        await createEvent(eventData);
      }
      onClose();
      // Using window.location.reload() temporarily to force data refetching. 
      // Next.js revalidatePath should handle cache invalidation, but reload ensures local state reset.
      window.location.reload(); 
    } catch (err) {
      console.error(err);
      alert("Đã có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!event || !window.confirm("Bạn có chắc muốn xóa sự kiện này?")) return;
    setLoading(true);
    try {
      await deleteEvent(event.id);
      onClose();
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Lỗi khi xóa sự kiện");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-near-black/20 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-border-cream flex justify-between items-center bg-ivory">
          <h3 className="text-[18px] font-headline font-semibold text-near-black">
            {event ? "Chỉnh sửa sự kiện" : "Tạo sự kiện mới"}
          </h3>
          <button onClick={onClose} className="text-olive-gray hover:text-near-black transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div>
            <label className="block text-[13px] font-medium text-olive-gray mb-1">Tiêu đề</label>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-cream focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta text-[14px]"
              placeholder="VD: Họp dự án mới..."
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-olive-gray mb-1">Giờ bắt đầu</label>
              <input
                required
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-cream focus:outline-none focus:border-terracotta text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-olive-gray mb-1">Giờ kết thúc</label>
              <input
                required
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-cream focus:outline-none focus:border-terracotta text-[14px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-olive-gray mb-1">Màu sắc</label>
            <div className="flex gap-3">
              {['blue', 'red', 'green', 'yellow'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    color === c ? 'ring-2 ring-offset-2 ring-terracotta' : ''
                  } ${
                    c === 'blue' ? 'bg-blue-500' : c === 'red' ? 'bg-red-500' : c === 'green' ? 'bg-green-500' : 'bg-yellow-500'
                  }`}
                >
                  {color === c && <span className="material-symbols-outlined text-white !text-[16px]">check</span>}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-olive-gray mb-1">Mô tả chi tiết</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-cream focus:outline-none focus:border-terracotta text-[14px] resize-none"
              placeholder="Thêm ghi chú..."
            />
          </div>

          <div className="flex justify-end gap-3 mt-4">
            {event && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="px-4 py-2 rounded-xl text-red-600 hover:bg-red-50 font-medium text-[14px] transition-colors"
              >
                Xóa
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-olive-gray hover:bg-warm-sand font-medium text-[14px] transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-terracotta text-white font-medium text-[14px] hover:bg-terracotta/90 transition-colors disabled:opacity-50"
            >
              {loading ? "Đang lưu..." : "Lưu sự kiện"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
