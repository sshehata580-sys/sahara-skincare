import { useTheme } from "../context/useTheme";

// A small switch: sun = light, moon = dark
function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      className={isDark ? "theme-switch dark" : "theme-switch"}
      onClick={toggleTheme}
    >
      <span className="theme-knob" aria-hidden="true">
        {isDark ? "☾" : "☼"}
      </span>
    </button>
  );
}

export default ThemeToggle;