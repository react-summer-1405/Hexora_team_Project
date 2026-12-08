import { Skeleton } from '@heroui/react'

const TicketHistoryPending = () => {
  return (
      <div className="w-full space-y-4" >
        <div className="flex items-center justify-between">
          <Skeleton animationType="shimmer" className="h-6 w-24 rounded-lg" />
          <Skeleton animationType="shimmer" className="h-7 w-16 rounded-lg" />
        </div>

        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-4 rounded-xl border border-border bg-bg-main p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Skeleton
                    animationType="shimmer"
                    className="h-5 w-40 rounded-lg"
                  />
                  <Skeleton
                    animationType="shimmer"
                    className="h-6 w-14 rounded-md"
                  />
                </div>

                <div className="space-y-2">
                  <Skeleton
                    animationType="shimmer"
                    className="h-4 w-full rounded-lg"
                  />
                  <Skeleton
                    animationType="shimmer"
                    className="h-4 w-2/3 rounded-lg"
                  />
                </div>

                <Skeleton
                  animationType="shimmer"
                  className="h-4 w-36 rounded-lg"
                />
              </div>

              <Skeleton
                animationType="shimmer"
                className="h-9 w-28 shrink-0 rounded-full"
              />
            </div>
          ))}
        </div>
      </div>  )
}

export default TicketHistoryPending