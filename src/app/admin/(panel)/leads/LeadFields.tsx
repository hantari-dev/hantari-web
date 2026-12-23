"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setLeadNextStep, setLeadStatus } from "@/lib/admin/actions";
import { STATUS_LABELS, STATUSES, type Status } from "@/lib/admin/shared";

const COLORS: Record<Status, string> = {
  new: "bg-[#E3F1E8] text-[#145C38]",
  contacted: "bg-[#E6EBFA] text-[#233C99]",
  proposal: "bg-[#FBEBD9] text-[#7A3B00]",
  won: "bg-ink text-white",
  lost: "bg-stone text-[#4F5257]",
};

export function StatusSelect({ id, name, status }: { id: number; name: string; status: Status }) {
  const [shown, setShown] = useOptimistic(status);
  const [, start] = useTransition();
  return (
    <select
      aria-label={`Status for ${name}`}
      value={shown}
      onChange={(e) => {
        const next = e.target.value as Status;
        start(async () => {
          setShown(next);
          await setLeadStatus(id, next);
        });
      }}
      className={`h-9 rounded-lg px-2 text-sm font-medium ${COLORS[shown]}`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s} className="bg-white text-ink">{STATUS_LABELS[s]}</option>
      ))}
    </select>
  );
}

/** Saves when you leave the field or press Enter. */
export function NextStep({ id, name, value }: { id: number; name: string; value: string }) {
  const [saved, setSaved] = useState(value);
  const [note, setNote] = useState("");
  const save = async (text: string) => {
    if (text.trim() === saved) return;
    try {
      await setLeadNextStep(id, text);
      setSaved(text.trim());
      setNote("Saved");
    } catch {
      setNote("Not saved. Please try again.");
    }
  };
  return (
    <>
      <input
        defaultValue={value}
        maxLength={300}
        aria-label={`Next step for ${name}`}
        placeholder="Add a next step"
        onChange={() => setNote("")}
        onBlur={(e) => void save(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-9 w-full min-w-[150px] rounded-lg border border-transparent bg-transparent px-2 text-[15px] outline-none hover:border-[#C9C4B8] focus:border-signal focus:bg-white"
      />
      <span role="status" className="px-2 text-[13px] text-graphite">{note}</span>
    </>
  );
}
