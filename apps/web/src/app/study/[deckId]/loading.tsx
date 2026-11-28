export default function Loading() {
  return (
    <main className="study-grid" aria-busy="true">
      <p className="sr-only">Loading cards</p>
      <div className="flex items-center justify-between px-4">
        <span className="inline-block min-h-12 min-w-12 bg-sunken" />
        <span className="inline-block min-h-12 min-w-12 bg-sunken" />
      </div>
      <div className="mx-4 h-16 bg-sunken" />
      <div className="stage">
        <div className="stack" data-stack="0">
          <div data-card className="bg-sunken" />
        </div>
      </div>
      <div className="dock px-4 pt-3">
        <div className="min-h-14 bg-sunken" />
      </div>
    </main>
  );
}
