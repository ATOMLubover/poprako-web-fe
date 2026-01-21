export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const toDate = (v?: number | string | null) => {
  if (v == null || v === "") {
    return undefined;
  }

  const n = typeof v === "string" ? Number(v) : v;

  if (Number.isNaN(n)) {
    return undefined;
  }

  // Backend timestamps are Unix seconds — convert to milliseconds
  return new Date(n * 1000);
};
