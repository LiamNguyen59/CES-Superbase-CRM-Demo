"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type CalendarEvent = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  color: string;
  created_at: string;
  updated_at: string;
};

export async function getEvents(start?: string, end?: string) {
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("events").select("*");
  
  if (start && end) {
    query = query.gte("start_time", start).lte("end_time", end);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as CalendarEvent[];
}

export async function createEvent(data: {
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  color?: string;
}) {
  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error("Unauthorized");

  const { error } = await supabase.from("events").insert({
    ...data,
    user_id: userData.user.id,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/calendar");
}

export async function updateEvent(
  id: string,
  data: {
    title?: string;
    description?: string;
    start_time?: string;
    end_time?: string;
    color?: string;
  }
) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("events").update(data).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/calendar");
}

export async function deleteEvent(id: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/calendar");
}
