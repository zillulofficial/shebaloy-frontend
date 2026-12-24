/** Saves rows as a CSV file that Excel opens correctly, Bangla included. */
export function downloadCsv(name: string, rows: (string | number)[][]) {
  // A text cell starting with = + - @ would run as a formula in Excel
  const safe = (cell: string | number) => (typeof cell === "string" && /^[=+\-@\t]/.test(cell) ? `'${cell}` : String(cell));
  const text = rows.map((row) => row.map((cell) => `"${safe(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
