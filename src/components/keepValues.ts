import { startTransition, type FormEvent } from "react";

/** Submits without React's automatic reset, so what the visitor typed stays there if a field needs fixing. */
export const keepValues = (action: (data: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => action(data));
};
