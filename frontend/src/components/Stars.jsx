// 4 -> ★★★★☆
function Stars({ rating }) {
  const full = Math.round(rating);

  return (
    <span className="stars" role="img" aria-label={`${rating} out of 5`}>
      {"★".repeat(full)}
      {"☆".repeat(5 - full)}
    </span>
  );
}

export default Stars;