import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useLanguage } from '@/contexts/LanguageContext';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-md">
      <div className="text-center space-y-md">
        <h1 className="text-display font-bold">404</h1>
        <p className="text-h2 text-muted-foreground">{t('pageNotFoundMessage')}</p>
        <a href="/" className="text-secondary hover:opacity-90 underline text-body-lg">
          {t('returnHome')}
        </a>
      </div>
    </div>
  );
};

export default NotFound;
