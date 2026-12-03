import { Skeleton } from "@/components/ui/skeleton";

export default function AppLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto flex w-full max-w-360 flex-col gap-7"
    >
      <span className="sr-only">Carregando...</span>

      <div className="border-b border-border pb-5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-3 h-7 w-56" />
        <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-36 rounded-lg" />
        ))}
      </div>

      <Skeleton className="h-72 rounded-lg" />
    </div>
  );
}