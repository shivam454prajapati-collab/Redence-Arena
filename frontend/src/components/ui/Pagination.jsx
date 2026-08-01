export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  const range = [];
  const delta = 2;
  for (let i = Math.max(1, page - delta); i <= Math.min(pages, page + delta); i++) {
    range.push(i);
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="px-3 py-2 rounded-lg bg-game-card border border-game-border text-gray-400 hover:text-white hover:border-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-inter text-sm"
      >
        ‹ Prev
      </button>

      {range[0] > 1 && (
        <>
          <button onClick={() => onPageChange(1)} className="px-3 py-2 rounded-lg bg-game-card border border-game-border text-gray-400 hover:text-white text-sm font-inter">1</button>
          {range[0] > 2 && <span className="text-gray-600">…</span>}
        </>
      )}

      {range.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`px-3 py-2 rounded-lg border text-sm font-medium font-inter transition-all ${
            p === page
              ? 'bg-primary-600 border-primary-600 text-white shadow-glow-sm'
              : 'bg-game-card border-game-border text-gray-400 hover:text-white hover:border-primary-600'
          }`}
        >
          {p}
        </button>
      ))}

      {range[range.length - 1] < pages && (
        <>
          {range[range.length - 1] < pages - 1 && <span className="text-gray-600">…</span>}
          <button onClick={() => onPageChange(pages)} className="px-3 py-2 rounded-lg bg-game-card border border-game-border text-gray-400 hover:text-white text-sm font-inter">{pages}</button>
        </>
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
        className="px-3 py-2 rounded-lg bg-game-card border border-game-border text-gray-400 hover:text-white hover:border-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-inter text-sm"
      >
        Next ›
      </button>
    </div>
  );
}
