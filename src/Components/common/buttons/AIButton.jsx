
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Cpu, Loader } from "react-feather";


const AIButton = ({
  content = "تحلیل توسط هوش مصنوعی",
  onClick,
  isLoading = false,
  isActive = false,
  disabled = false,
  className = "",
  type = "button",
}) => {
  const buttonRef = useRef(null);
  const shineRef = useRef(null);

  useEffect(() => {
    const button = buttonRef.current;
    const shine = shineRef.current;

    if (!button || disabled) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        shine,
        { xPercent: -150 },
        {
          xPercent: 250,
          duration: 2.5,
          repeat: -1,
          repeatDelay: 0.8,
          ease: "power1.inOut",
        }
      );
    }, button);

    return () => ctx.revert();
  }, [disabled]);

  const active = isActive || isLoading;

  return (
    <button
      ref={buttonRef}
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`
        cursor-pointer
        relative isolate overflow-hidden
        inline-flex items-center justify-center gap-2.5
        px-6 py-3 rounded-full
        text-white text-sm sm:text-base font-semibold
        border border-white/20
        transition-all duration-300 ease-out
        focus:outline-none focus-visible:ring-4
        focus-visible:ring-purple-400/30
        select-none

        ${
          active
            ? `
              bg-gradient-to-r from-indigo-700 via-purple-700 to-violet-800
              shadow-lg shadow-purple-600/40
              ring-2 ring-purple-400/40
            `
            : `
              bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600
              shadow-md shadow-purple-500/20
              hover:-translate-y-0.5
              hover:shadow-lg hover:shadow-purple-500/40
              hover:brightness-110
              active:translate-y-0
              active:scale-[0.96]
              active:brightness-90
            `
        }

        disabled:cursor-not-allowed
        disabled:opacity-90
        ${className}
      `}
    >
      {/* افکت نور */}
      {!active && (
        <span
          ref={shineRef}
          className="
            absolute inset-y-0 left-0 w-1/3
            bg-gradient-to-r from-transparent via-white/30 to-transparent
            skew-x-[-20deg]
            pointer-events-none
          "
        />
      )}

     
      {isLoading ? (
        <Loader
          size={19}
          className="relative z-10 shrink-0 animate-spin"
        />
      ) : (
        <Cpu
          size={19}
          className="relative z-10 shrink-0 transition-transform duration-300 group-hover:scale-110"
        />
      )}

      <span className="relative z-10 whitespace-nowrap">
        {content}
      </span>
    </button>
  );
};

export default AIButton;
