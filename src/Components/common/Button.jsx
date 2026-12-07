const Button = ({
  title,
  ariaLabel,
  type = "",
  content,
  color = "bg-bg-dark",
  textColor = "text-text-white",
  textSize = "text-base ",
  icon,
  onClick,
  customStyle = "",
  circle = false,
  iconSize = "w-6 h-6 dark:invert",
  disabled,
}) => {
  return (
    <button
      title={title}
      aria-label={ariaLabel}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
  relative
  ${circle ? "p-0 aspect-square shrink-0" : "w-max px-5 py-3"}
  ${color} ${customStyle} whitespace-nowrap
  flex flex-row items-center justify-center gap-2 rounded-full
  ${textColor} ${textSize} md:text-base
  transition-all duration-200 ease-in-out
  select-none

  ${
    disabled
      ? "cursor-not-allowed opacity-80"
      : `
        cursor-pointer
        hover:-translate-y-0.5
        hover:shadow-[0_3px_10px_1px_#888]
        active:shadow-[0_4px_8px_rgba(0,0,0,0.15)]
        active:scale-95
      `
  }
`}
    >
      {icon && <img src={icon} alt="" className={iconSize} />}
      {content}
    </button>
  );
};

export default Button;
