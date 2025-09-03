import { useTheme } from "../../context/ThemeContext";

export const ThemeToggleButton: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      className="relative flex items-center justify-center transition-all duration-300 ease-in-out focus:outline-none"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {/* Toggle Switch Track */}
      <div className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
        isDark ? 'bg-gray-700' : 'bg-gray-300'
      }`}>
        {/* Toggle Handle */}
        <div className={`absolute top-0.5 w-6 h-6 rounded-full transition-transform duration-300 transform ${
          isDark ? 'translate-x-7 bg-gray-900' : 'translate-x-0.5 bg-white'
        } shadow-md`}>
          {/* Icon inside handle */}
          <div className="flex items-center justify-center w-full h-full">
            {isDark ? (
              // Moon icon for dark mode
              <svg className="w-3 h-3 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            ) : (
              // Sun icon with spoked rays for light mode
              <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                <circle cx="10" cy="10" r="1.5" />
                <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zM10 18a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM2 10a1 1 0 011-1h1a1 1 0 110 2H3a1 1 0 01-1-1zM18 10a1 1 0 011-1h1a1 1 0 110 2h-1a1 1 0 01-1-1zM4.464 4.464a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414L4.464 5.878a1 1 0 010-1.414zM15.536 15.536a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414l-.707-.707a1 1 0 010-1.414zM4.464 15.536a1 1 0 011.414 0l.707.707a1 1 0 01-1.414-1.414l-.707.707a1 1 0 010 1.414zM15.536 4.464a1 1 0 011.414 0l.707.707a1 1 0 01-1.414-1.414l.707.707a1 1 0 010-1.414z" />
              </svg>
            )}
          </div>
        </div>
      </div>
    </button>
  );
};
