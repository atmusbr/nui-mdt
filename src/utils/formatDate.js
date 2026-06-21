/**
 * Formata um timestamp (segundos) ou `Date` conforme o padrão informado.
 * @param {number|Date} value
 * @param {string} [format="DD/MM/YYYY HH:mm:ss"]
 * @returns {string}
 */
export default function formatDate(value, format = "DD/MM/YYYY HH:mm:ss") {
  if (!value) return "";

  let date;
  if (typeof value === "number") {
    date = new Date(value * 1000);
  } else if (value instanceof Date) {
    date = value;
  } else {
    throw new Error("O argumento deve ser um timestamp ou um objeto Date.");
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return format
    .replace("YYYY", String(year))
    .replace("MM", month)
    .replace("DD", day)
    .replace("HH", hours)
    .replace("mm", minutes)
    .replace("ss", seconds);
}
