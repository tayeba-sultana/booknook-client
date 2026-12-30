export default function Loading() {
  return <main className="grid flex-1 place-items-center py-16" role="status">
    <span className="loading loading-spinner loading-lg text-primary" />
    <span className="sr-only">Loading page</span>
  </main>;
}
