const InfoItem = ({ label, value, variant }) => {
  const badgeStyles = {
    danger: "bg-danger text-text-white",
    primary: "bg-primary text-text-white",
    purple: "bg-badge-purple text-text-white",
  };

  return (
    <div className="min-w-0 flex flex-col items-start justify-start gap-3 border-e border-b border-border p-3 md:border-b-0 md:p-4 cursor-default">
      <span className="text-text-muted text-sm font-medium">{label}</span>

      {variant ? (
        <span
          title={value}
          className={`max-w-full rounded-[32px] text-sm md:text-base font-medium py-1 px-3 line-clamp-2 break-all ${
            badgeStyles[variant]
          }`}
        >
          {value}
        </span>
      ) : (
        <span
          title={value}
          className="max-w-full text-sm md:text-base font-medium line-clamp-2 break-all"
        >
          {value}
        </span>
      )}
    </div>
  );
};

export default InfoItem;
