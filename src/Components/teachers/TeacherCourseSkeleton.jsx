import { Skeleton } from "@heroui/react";

const TeacherCourseSkeleton = () => (
  <div
    aria-hidden="true"
    className="flex min-h-16 w-full items-center gap-[clamp(8px,2vw,14px)] rounded-[15px] border border-(color:--color-border) bg-(color:--color-bg-main) p-[clamp(7px,1.7vw,12px)]"
  >
    <Skeleton className="aspect-square w-[clamp(36px,7vw,54px)] shrink-0 rounded-[10px]" />
    <div className="grid min-w-0 flex-1 gap-0.5">
      <div className="text-[clamp(.79rem,2vw,.98rem)] leading-[1.55]">
        <Skeleton className="h-[1em] w-3/5 rounded-lg" />
      </div>
      <div className="text-[.76rem] leading-[1.45]">
        <Skeleton className="h-[1em] w-4/5 rounded-lg" />
      </div>
    </div>
    <Skeleton className="size-[clamp(25px,7vw,34px)] shrink-0 rounded-full" />
  </div>
);

export default TeacherCourseSkeleton;