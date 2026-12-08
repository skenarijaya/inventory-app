export const rupiah = (v: unknown) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(v));

export const dateTime = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(d);

export const MOVEMENT_LABEL = { IN: "Masuk", OUT: "Keluar", ADJUSTMENT: "Penyesuaian" } as const;
