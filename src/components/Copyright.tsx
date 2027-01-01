"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

const never = () => () => {};

/**
 * "© 2027 Hantari". The pages are built ahead of time, so the year of the build would stay until the next
 * deployment; in the browser it is replaced with the current one.
 */
export function Copyright({ builtIn }: { builtIn: number }) {
  const t = useTranslations("footer");
  const year = useSyncExternalStore(never, () => new Date().getFullYear(), () => builtIn);
  return <span>{t("rights", { year })}</span>;
}
