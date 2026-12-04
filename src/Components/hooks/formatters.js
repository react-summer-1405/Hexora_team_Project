export const formatNumber = (n = 0, locale = "fa-IR", options) => Number(n).toLocaleString(locale, options);

export const formatDate = (iso, locale = "fa-IR") =>
  iso
    ? new Date(iso).toLocaleDateString(locale, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";
