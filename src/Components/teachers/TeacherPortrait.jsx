import TeacherMedia from "./TeacherMedia";

const TeacherPortrait = ({ name, image, size = "size-[102px] text-[2.2rem]" }) => {
  const initials = name.split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("");

  return (
    <TeacherMedia
      src={image}
      className={`shrink-0 rounded-[26%] border border-[color:color-mix(in_srgb,var(--color-primary)_27%,var(--color-border))] bg-[linear-gradient(145deg,#2e56b1,#172f60)] font-extrabold text-white shadow-[0_10px_24px_#172f6026] ${size}`}
      fallback={<span dir="auto">{initials}</span>}
    />
  );
};

export default TeacherPortrait;