import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";
import ThemeToggle from "./ThemeToggle";

// Small line icons. "currentColor" = the same colour as the text
function Icon({ name }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
    heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
    cart: <><path d="M3 4h2l2.4 11h10.2L20 8H6.2" /><circle cx="9" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  };
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function NavBar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { products } = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false); // the links on phones
  const [userOpen, setUserOpen] = useState(false); // the small menu under "Hi, name"

  // Close both menus after a click on a link
  const closeMenus = () => {
    setMenuOpen(false);
    setUserOpen(false);
  };

  const handleLogout = () => {
    closeMenus();
    logout();
  };

  return (
    <header className="site-nav">
      <nav className="nav-inner" aria-label="Main menu">
        <button
          type="button"
          className="nav-burger"
          aria-label="Open the menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name="menu" />
        </button>

        <Link to="/" className="nav-brand" onClick={closeMenus}>
          <img src="/logo-mark.png" alt="" />
          <span>SAHARA</span>
        </Link>

        {/* The links in the middle */}
        <ul className={menuOpen ? "nav-links open" : "nav-links"}>
          <li><NavLink to="/" end onClick={closeMenus}>Home</NavLink></li>
          <li><NavLink to="/shop" onClick={closeMenus}>Shop</NavLink></li>
          {user && <li><NavLink to="/orders" onClick={closeMenus}>My orders</NavLink></li>}
          {user && <li><NavLink to="/wishlist" onClick={closeMenus}>Wishlist</NavLink></li>}
          {user?.role === "admin" && (
            <li><NavLink to="/admin" onClick={closeMenus}>Admin</NavLink></li>
          )}
        </ul>

        {/* The icons on the right */}
        <div className="nav-actions">
          <Link to="/shop" className="nav-icon-link nav-search" aria-label="Search products" onClick={closeMenus}>
            <Icon name="search" />
          </Link>

          {user && (
            <Link
              to="/wishlist"
              className="nav-icon-link"
              aria-label={`Wishlist, ${products.length} products`}
              onClick={closeMenus}
            >
              <Icon name="heart" />
              {products.length > 0 && <span className="nav-badge">{products.length}</span>}
            </Link>
          )}

          <Link
            to="/cart"
            className="nav-icon-link"
            aria-label={`Cart, ${itemCount} items`}
            onClick={closeMenus}
          >
            <Icon name="cart" />
            {itemCount > 0 && <span className="nav-badge">{itemCount}</span>}
          </Link>

          {user ? (
            <div className="nav-user">
              <button
                type="button"
                className="nav-user-button"
                aria-expanded={userOpen}
                onClick={() => setUserOpen(!userOpen)}
              >
                <Icon name="user" />
                <span className="nav-user-name">Hi, {user.name}</span>
              </button>
              {userOpen && (
                <div className="nav-user-menu">
                  <Link to="/orders" onClick={closeMenus}>My orders</Link>
                  <button type="button" onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav-user-button" onClick={closeMenus}>
              <Icon name="user" />
              <span className="nav-user-name">Login</span>
            </Link>
          )}

          <span className="nav-divider" aria-hidden="true" />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}

export default NavBar;