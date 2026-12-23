"use client";

import { useState } from "react";
import { danger, secondary } from "../styles";

/** Deleting takes two clicks: the first one asks. Use it inside a form. */
export function ConfirmButton({ label, question }: { label: string; question: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return <button type="button" onClick={() => setAsking(true)} className={danger}>{label}</button>;
  }
  return (
    <span className="flex flex-wrap items-center gap-2.5">
      <span className="w-full text-sm">{question}</span>
      <button type="submit" className={danger}>Yes, delete</button>
      <button type="button" onClick={() => setAsking(false)} className={secondary}>Keep</button>
    </span>
  );
}
