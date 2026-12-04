const TeacherChevron = ({ className = "size-9" }) => (
  <span
    aria-hidden="true"
    className={`grid shrink-0 place-items-center rounded-full bg-[color:color-mix(in_srgb,var(--color-primary)_12%,transparent)] before:size-[7px] before:rotate-45 before:border-t-[1.7px] before:border-e-[1.7px] before:border-current before:content-[''] rtl:before:-rotate-45 ${className}`}
  />
);

export default TeacherChevron;