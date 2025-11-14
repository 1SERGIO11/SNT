import { useState, useEffect } from 'react';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';
import { X, Info } from 'lucide-react';

export function WelcomeBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has dismissed the banner before
    const dismissed = localStorage.getItem('welcomeBannerDismissed');
    if (!dismissed) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('welcomeBannerDismissed', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <Alert className="mb-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/30 dark:to-blue-900/30 border-green-200 dark:border-green-700">
      <Info className="h-4 w-4 text-green-600 dark:text-green-400" />
      <AlertDescription className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="mb-2 text-gray-900 dark:text-gray-100">
            <strong>Добро пожаловать на сайт СНТ "Сады Корсаково"!</strong>
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
            Здесь вы найдёте новости товарищества, объявления от соседей и общий чат для общения.
          </p>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p className="mb-1">🔐 Для доступа к чату необходимо зарегистрироваться</p>
            <p>📋 Подавайте объявления и участвуйте в жизни СНТ</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDismiss}
          className="flex-shrink-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </AlertDescription>
    </Alert>
  );
}
