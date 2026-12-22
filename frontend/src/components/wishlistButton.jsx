import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useWishlist } from "../context/useWishlist";

function WishlistButton({ product }) {
  const { user } = useAuth();
  const { loading, isSaved, toggle } = useWishlist();
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const saved = isSaved(product._id);

  const handleClick = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setSaving(true);
    try {
      await toggle(product);
    } catch (err) {
      window.alert(err.response?.data?.message || "Could not update your wishlist");
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      className="wishlist-button"
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      disabled={saving || loading}
      onClick={handleClick}
    >
      {saved ? "♥" : "♡"}
    </button>
  );
}

export default WishlistButton;