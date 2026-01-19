import * as React from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';

interface FooterProps {
  className?: string;
}

const Footer: React.FC<FooterProps> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <footer className={cn('border-t border-border bg-background', className)}>
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-cyan via-accent-pink to-accent-yellow flex items-center justify-center">
                <span className="text-white font-display font-bold text-lg">K</span>
              </div>
              <span className="font-display font-bold text-xl text-foreground">
                Kids Academy
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Современный образовательный центр для детей от 1 до 14 лет
            </p>
          </div>

          {/* Programs */}
          <div>
            <p className="font-display font-semibold text-foreground mb-4">
              {t('footer.programs')}
            </p>
            <ul className="space-y-2">
              <li>
                <a href="/programs/early-development" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Раннее развитие
                </a>
              </li>
              <li>
                <a href="/programs/preschool" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Подготовка к школе
                </a>
              </li>
              <li>
                <a href="/programs/english" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Английский язык
                </a>
              </li>
              <li>
                <a href="/programs/art-studio" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Творческая студия
                </a>
              </li>
            </ul>
          </div>

          {/* About */}
          <div>
            <p className="font-display font-semibold text-foreground mb-4">
              {t('footer.about')}
            </p>
            <ul className="space-y-2">
              <li>
                <a href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  О нас
                </a>
              </li>
              <li>
                <a href="/news" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Новости
                </a>
              </li>
              <li>
                <a href="/gallery" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Галерея
                </a>
              </li>
              <li>
                <a href="/careers" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Вакансии
                </a>
              </li>
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <p className="font-display font-semibold text-foreground mb-4">
              {t('footer.contacts')}
            </p>
            <ul className="space-y-2">
              <li className="text-sm text-muted-foreground">
                +7 (495) 123-45-67
              </li>
              <li className="text-sm text-muted-foreground">
                info@kidsacademy.ru
              </li>
              <li className="text-sm text-muted-foreground">
                Москва, ул. Пушкина, д. 10
              </li>
            </ul>
            <div className="flex gap-3 mt-4">
              {/* Social Icons */}
              <a href="#" aria-label="Facebook" className="w-9 h-9 rounded-lg bg-secondary hover:bg-accent-cyan/20 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 5.013 3.693 9.153 8.505 9.876V14.65H8.031v-2.629h2.474v-1.749c0-2.896 1.411-4.167 3.818-4.167 1.153 0 1.762.086 2.051.124v2.294h-1.642c-1.022 0-1.379.969-1.379 2.061v1.437h2.995l-.406 2.629h-2.588v7.247C18.235 21.236 22 17.062 22 12c0-5.523-4.477-10-10-10z"/>
                </svg>
              </a>
              <a href="#" aria-label="Instagram" className="w-9 h-9 rounded-lg bg-secondary hover:bg-accent-pink/20 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153a4.908 4.908 0 0 1 1.153 1.772c.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122 0 2.717-.01 3.056-.06 4.122-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 0 1-1.153 1.772 4.915 4.915 0 0 1-1.772 1.153c-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06-2.717 0-3.056-.01-4.122-.06-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 0 1-1.772-1.153 4.904 4.904 0 0 1-1.153-1.772c-.248-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12c0-2.717.01-3.056.06-4.122.05-1.066.217-1.79.465-2.428a4.88 4.88 0 0 1 1.153-1.772A4.897 4.897 0 0 1 5.45 2.525c.638-.248 1.362-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-.25a1.25 1.25 0 0 0-2.5 0 1.25 1.25 0 0 0 2.5 0zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>
                </svg>
              </a>
              <a href="#" aria-label="TikTok" className="w-9 h-9 rounded-lg bg-secondary hover:bg-accent-cyan/20 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            {t('footer.copyright')}
          </p>
          <div className="flex gap-6">
            <a href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {t('footer.privacy')}
            </a>
            <a href="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {t('footer.terms')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
