import { Link } from "react-router-dom";

// Shown when the address matches no page, such as /abc
function NotFoundPage() {
  return (
    <div className="not-found-page">
      <p className="not-found-code">404</p>
      <h1>Page not found</h1>
      <p className="not-found-text">
        Sorry, we couldn't find the page you're looking for.
      </p>
      <Link to="/" className="button-main">Back to homepage</Link>
    </div>
  );
}

export default NotFoundPage;