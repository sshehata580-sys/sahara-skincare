import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/useAuth";
import formatDate from "../Utils/Format";
import Stars from "./Stars";
import FieldError from "./FieldError";

const emptyForm = { rating: "", comment: "" };

function Reviews({ productId }) {
  const { user } = useAuth();
  const [data, setData] = useState(null); // { reviews, average, count }
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    api
      .get(`/products/${productId}/reviews`)
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load reviews"));
  }, [productId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      await api.post(`/products/${productId}/reviews`, {
        rating: Number(form.rating),
        comment: form.comment,
      });
      setForm(emptyForm);

      // Load the list again, so the average is new too
      const res = await api.get(`/products/${productId}/reviews`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your review");
      setFieldErrors(err.response?.data?.errors || {});
    } finally {
      setSaving(false);
    }
  };

  const alreadyReviewed = user && data?.reviews.some((r) => r.user?._id === user.id);

  return (
    <section className="reviews">
      <h2>Reviews</h2>

      {error && <p className="error-msg" role="alert">{error}</p>}
      {!data && !error && <p>Loading...</p>}

      {data && (
        <>
          {data.count === 0 ? (
            <p>No reviews yet.</p>
          ) : (
            <p>
              <Stars rating={data.average} /> {data.average.toFixed(1)} out of 5 ({data.count})
            </p>
          )}

          {!user ? (
            <p>
              <Link to="/login">Log in</Link> to write a review.
            </p>
          ) : alreadyReviewed ? (
            <p>You reviewed this product. Thank you!</p>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="rating">Your rating</label>
              <select
                id="rating"
                name="rating"
                value={form.rating}
                onChange={handleChange}
                required
              >
                <option value="">Choose...</option>
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Good</option>
                <option value="3">3 - Okay</option>
                <option value="2">2 - Poor</option>
                <option value="1">1 - Bad</option>
              </select>
              <FieldError message={fieldErrors.rating} />

              <label htmlFor="comment">Your comment</label>
              <textarea
                id="comment"
                name="comment"
                rows="3"
                maxLength="500"
                value={form.comment}
                onChange={handleChange}
                required
              />
              <FieldError message={fieldErrors.comment} />

              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Send review"}
              </button>
            </form>
          )}

          <ul className="review-list">
            {data.reviews.map((review) => (
              <li key={review._id}>
                <p>
                  <strong>{review.user?.name || "Deleted user"}</strong>{" "}
                  <Stars rating={review.rating} />
                </p>
                <p>{review.comment}</p>
                <small>{formatDate(review.createdAt)}</small>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default Reviews;