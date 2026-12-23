"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Nav({ newLeads, open }: { newLeads: number; open: number }) {
  const path = usePathname();
  const items = [
    { href: "/admin", label: "Conversations", note: "" },
    { href: "/admin/leads", label: "Leads", note: newLeads ? `${newLeads} new` : "" },
    { href: "/admin/questions", label: "Unanswered", note: open ? String(open) : "" },
  ];
  return (
    <div className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((i) => {
        const on = path === i.href;
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={on ? "page" : undefined}
            className={`flex min-h-11 items-center justify-between gap-2.5 whitespace-nowrap rounded-lg px-3 ${on ? "bg-white font-medium" : "hover:bg-white/50"}`}
          >
            {i.label}
            {i.note && <span className="text-[13px] font-medium text-signal">{i.note}</span>}
          </Link>
        );
      })}
    </div>
  );
}
