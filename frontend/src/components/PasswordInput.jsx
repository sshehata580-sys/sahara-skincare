import { useState } from "react";

// A password box with an eye button that shows or hides the text
function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-box">
      <input {...props} type={visible ? "text" : "password"} />
      <button
        type="button"
        className="eye-button"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible(!visible)}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}

export default PasswordInput;