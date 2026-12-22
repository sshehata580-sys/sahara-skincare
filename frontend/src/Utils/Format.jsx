// "2026-12-16T21:05:00Z" -> "16 December 2026"
const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default formatDate;