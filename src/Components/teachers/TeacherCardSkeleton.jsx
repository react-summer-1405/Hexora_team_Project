import { Skeleton } from "@heroui/react";

const TeacherCardSkeleton = () => (
  <div
    aria-hidden="true"
    className="flex h-full  w-full flex-col overflow-hidden rounded-3xl border border-(color:--color-border) bg-(color:--color-bg-main) min-[641px]:grid min-[641px]:min-h-[204px] min-[641px]:grid-cols-[minmax(0,.38fr)_minmax(0,.62fr)]"
  >
    <div className="grid min-h-[154px] place-items-center bg-[color:color-mix(in_srgb,var(--color-primary)_7%,var(--color-bg-field))] bg-[image:radial-gradient(ellipse_at_50%_45%,#6499ff26,transparent_70%)] p-[18px]">
      <Skeleton className="size-[102px] rounded-[26%] min-[641px]:size-[126px]" />
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-[7px] p-[clamp(16px,2.8vw,30px)] min-[641px]:justify-center">
      <div className="text-[clamp(1.12rem,2vw,1.45rem)] leading-[1.6]">
        <Skeleton className="h-[1em] w-3/4 rounded-lg" />
      </div>
      <div className="text-[.86rem] leading-normal">
        <Skeleton className="h-[1em] w-1/4 rounded-lg" />
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-[.84rem] min-[641px]:mt-2">
        <Skeleton className="h-[1em] w-2/5 rounded-lg" />
        <Skeleton className="size-9 shrink-0 rounded-full" />
      </div>
    </div>
  </div>
);

export default TeacherCardSkeleton;