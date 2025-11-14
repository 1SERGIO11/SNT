import { Moon, Sun, Sparkles } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './ui/button';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative group">
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleTheme}
        className="relative w-10 h-10 p-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
        aria-label="Переключить тему"
      >
        <div className="relative w-full h-full flex items-center justify-center">
          <div className={`absolute inset-0 rounded-full transition-all duration-300 ${
            theme === 'light' 
              ? 'bg-gradient-to-br from-yellow-100 to-orange-100 opacity-0 group-hover:opacity-100' 
              : 'bg-gradient-to-br from-blue-900/50 to-indigo-900/50 opacity-0 group-hover:opacity-100'
          }`} />
          <Sun 
            className={`absolute w-5 h-5 transition-all duration-300 ${
              theme === 'light' 
                ? 'rotate-0 scale-100 text-orange-500 drop-shadow-sm' 
                : 'rotate-90 scale-0 text-gray-400'
            }`}
          />
          <Moon 
            className={`absolute w-5 h-5 transition-all duration-300 ${
              theme === 'dark' 
                ? 'rotate-0 scale-100 text-blue-400 drop-shadow-sm' 
                : '-rotate-90 scale-0 text-gray-400'
            }`}
          />
          {theme === 'dark' && (
            <Sparkles 
              className="absolute w-2 h-2 text-yellow-300 top-1 right-1 animate-pulse"
            />
          )}
        </div>
      </Button>
      
      {/* Tooltip */}
      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
        <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
          {theme === 'light' ? '🌙 Тёмная тема' : '☀️ Светлая тема'}
        </div>
      </div>
    </div>
  );
}
