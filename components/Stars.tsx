// estrellas de valoracion de 1 a 5
export default function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" aria-label={`${rating} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`star${rating >= i - 0.25 ? ' on' : ''}`}>★</span>
      ))}
    </span>
  );
}
