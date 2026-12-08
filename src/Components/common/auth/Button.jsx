export default function Button({
  children,
  type = "button",
  onClick,
  disabled,
  className = "",
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full max-w-[398px] h-[48px] bg-primary text-white font-semibold rounded-[40px] flex items-center justify-center transition-opacity enabled:cursor-pointer enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}
