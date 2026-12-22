function Pagination({ page, totalPages, onPageChange }) {
  // One page is enough, so no buttons are needed
  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <button type="button" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
        Prev
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}

export default Pagination;