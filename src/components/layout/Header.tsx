import { useEffect, useRef, useState } from 'react';
import { REPOSITORY_URL } from '../../constants';
import { hashForRoute } from '../../hooks/useRoute';
import type { Route, Theme } from '../../types';
import { Icon, type IconName } from '../Icon';
import { BrandMark } from './BrandMark';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  route: Route;
  theme: Theme;
  onToggleTheme: () => void;
}

interface NavEntry {
  route: Route;
  label: string;
  hint: string;
  icon: IconName;
}

const TOOL_LINKS: NavEntry[] = [
  { route: 'analyze', label: 'Analyze', hint: 'Check password strength', icon: 'analyze' },
  { route: 'generate', label: 'Generate', hint: 'Create random passwords', icon: 'generate' },
  { route: 'compare', label: 'Compare', hint: 'Rank several candidates', icon: 'compare' },
  {
    route: 'dictionaries',
    label: 'Dictionaries',
    hint: 'Add your own word lists',
    icon: 'dictionary',
  },
];

const INFO_LINKS: NavEntry[] = [
  { route: 'learn', label: 'Password guide', hint: 'How to choose passwords', icon: 'learn' },
  { route: 'privacy', label: 'Privacy', hint: 'What leaves your browser', icon: 'shield' },
];

export function Header({ route, theme, onToggleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) {
        return;
      }
      setMenuOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    const firstLink = menuRef.current?.querySelector<HTMLAnchorElement>('a');
    firstLink?.focus();

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const renderLink = (item: NavEntry) => (
    <a
      key={item.route}
      href={hashForRoute(item.route)}
      className="side-link"
      aria-current={route === item.route ? 'page' : undefined}
    >
      <Icon name={item.icon} size={17} className="side-link__icon" />
      <span>{item.label}</span>
    </a>
  );

  return (
    <header className="sidebar">
      <a className="brand" href={hashForRoute('analyze')} onClick={() => setMenuOpen(false)}>
        <BrandMark size={28} />
        <span className="brand__text">
          <span className="brand__name">PassAnalyzer</span>
          <span className="brand__by">by Walid</span>
        </span>
      </a>

      <nav className="sidebar__nav" aria-label="Primary">
        <p className="sidebar__label">Tools</p>
        {TOOL_LINKS.map(renderLink)}
        <p className="sidebar__label">Reference</p>
        {INFO_LINKS.map(renderLink)}
      </nav>

      <div className="sidebar__footer">
        <p className="sidebar__status">
          <Icon name="offline" size={15} />
          <span>Runs on this device. Nothing you type is sent.</span>
        </p>
        <div className="sidebar__actions">
          <a
            className="icon-button"
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Source code on GitHub"
            title="Source code on GitHub"
          >
            <Icon name="github" size={17} />
          </a>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            ref={buttonRef}
            type="button"
            className="icon-button menu-button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={19} />
          </button>
        </div>
      </div>

      <div id="mobile-navigation" ref={menuRef} className="mobile-nav" hidden={!menuOpen}>
        <nav aria-label="Mobile primary">
          <ul className="mobile-nav__list">
            {[...TOOL_LINKS, ...INFO_LINKS].map((item) => (
              <li key={item.route}>
                <a
                  href={hashForRoute(item.route)}
                  className="mobile-nav__link"
                  aria-current={route === item.route ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name={item.icon} size={17} className="mobile-nav__icon" />
                  <span className="mobile-nav__title">{item.label}</span>
                  <span className="mobile-nav__hint">{item.hint}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
