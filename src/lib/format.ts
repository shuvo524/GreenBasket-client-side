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
      return "bg-[#0d4a34] text-[#a3e635]";
    case "Pending":
    case "Unpaid":
      return "bg-[#0d4a34] text-[#f2c230]";
    case "Cancelled":
    case "deactivated":
    case "inactive":
      return "bg-[#450a0a] text-red-300";
    case "Out for Delivery":
    case "Ready for Delivery":
      return "bg-[#0d4a34] text-[#d9f99d]";
    case "Processing":
    case "Confirmed":
      return "bg-[#0d4a34] text-[#a3e635]";
    default:
      return "bg-[#0d4a34] text-[#cfe3b8]";
  }
}
