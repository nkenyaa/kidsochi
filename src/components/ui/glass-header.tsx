import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from '@/i18n';

interface NavItem {
  label: string;
  href: string;
}

interface GlassHeaderProps {
  className?: string;
  logo?: React.ReactNode;
  showAuth?: boolean;
}

const GlassHeader = React.forwardRef<HTMLElement, GlassHeaderProps>(
  ({ className, logo, showAuth = true }, ref) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [scrolled, setScrolled] = React.useState(false);
    const location = useLocation();
    const { t } = useTranslation();

    const navItems: NavItem[] = [
      { label: t('nav.home'), href: '/' },
      { label: t('nav.programs'), href: '/programs' },
      { label: t('nav.news'), href: '/news' },
      { label: t('nav.gallery'), href: '/gallery' },
      { label: t('nav.contacts'), href: '/contacts' },
    ];

    React.useEffect(() => {
      const handleScroll = () => {
        setScrolled(window.scrollY > 20);
      };
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
      <motion.header
        ref={ref}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 safe-top',
          scrolled ? 'glass-strong' : 'bg-transparent',
          'transition-all duration-300',
          className
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              {logo || (
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-cyan via-accent-pink to-accent-yellow flex items-center justify-center">
                    <span className="text-white font-display font-bold text-lg">K</span>
                  </div>
                  <span className="font-display font-bold text-xl text-foreground hidden sm:block">
                    Kids Academy
                  </span>
                </div>
              )}
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                    location.pathname === item.href
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Auth Buttons */}
            {showAuth && (
              <div className="hidden md:flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/apply"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-accent-cyan to-accent-pink text-white shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105"
                >
                  {t('nav.apply')}
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-xl hover:bg-secondary transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X className="w-6 h-6 text-foreground" />
              ) : (
                <Menu className="w-6 h-6 text-foreground" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden pb-4"
            >
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      'px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                      location.pathname === item.href
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
                {showAuth && (
                  <>
                    <hr className="my-2 border-border" />
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary"
                    >
                      {t('nav.login')}
                    </Link>
                    <Link
                      to="/apply"
                      onClick={() => setIsOpen(false)}
                      className="mx-4 mt-2 px-5 py-3 rounded-xl text-sm font-semibold text-center bg-gradient-to-r from-accent-cyan to-accent-pink text-white"
                    >
                      {t('nav.apply')}
                    </Link>
                  </>
                )}
              </nav>
            </motion.div>
          )}
        </div>
      </motion.header>
    );
  }
);

GlassHeader.displayName = 'GlassHeader';

export { GlassHeader };
