export function money(amount: number | undefined | null): string {
  const value = Number(amount || 0);
  return `৳${value.toLocaleString("en-US", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function statusClasses(status?: string): string {
  switch (status) {
    case "Delivered":
    case "Paid":
    case "active":
      return "bg-emerald-100 text-emerald-800";
    case "Pending":
    case "Unpaid":
      return "bg-amber-100 text-amber-800";
    case "Cancelled":
    case "deactivated":
    case "inactive":
      return "bg-red-100 text-red-700";
    case "Out for Delivery":
    case "Ready for Delivery":
      return "bg-sky-100 text-sky-800";
    case "Processing":
    case "Confirmed":
      return "bg-lime-100 text-lime-800";
    default:
      return "bg-stone-100 text-stone-700";
  }
}
