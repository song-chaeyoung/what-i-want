export default function AdminLoading() {
  return (
    <section className="space-y-4">
      <div className="grid animate-pulse motion-reduce:animate-none divide-y divide-line overflow-hidden rounded-md border border-line bg-plain sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
        {[0, 1, 2].map((index) => (
          <div key={index} className="min-w-0 px-3.5 py-3">
            <div className="h-3 w-12 rounded bg-skeleton" />
            <div className="mt-2 h-6 w-20 rounded bg-skeleton" />
            <div className="mt-2 h-3 w-24 rounded bg-skeleton-soft" />
          </div>
        ))}
      </div>
      <div className="h-16 animate-pulse motion-reduce:animate-none rounded-md border border-line bg-plain" />
      <div className="h-40 animate-pulse motion-reduce:animate-none rounded-md border border-line bg-plain" />
    </section>
  );
}
