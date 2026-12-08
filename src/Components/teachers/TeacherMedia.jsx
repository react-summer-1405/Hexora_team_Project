import { useState } from "react";
import teacherIcon from "../../assets/icons/teacher.svg";

const TeacherMedia = ({ src, className = "" }) => {
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);

  const isLoaded = loadedSrc === src;
  const showImage = src && failedSrc !== src;
  const showIcon = !showImage || !isLoaded;

  return (
    <span className={`relative grid place-items-center overflow-hidden ${className}`} aria-hidden="true">
      {showIcon && (
        <img
          className={`absolute inset-0 m-auto size-1/2 object-contain dark:invert ${showImage ? "animate-pulse" : ""}`}
          src={teacherIcon}
          alt=""
        />
      )}

      {showImage && (
        <img
          src={src}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`block size-full object-cover transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </span>
  );
};

export default TeacherMedia;