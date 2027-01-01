import { APP_NAME, APP_VERSION, LICENSE_URL, REPOSITORY_URL, ZXCVBN_URL } from '../../constants';
import { hashForRoute } from '../../hooks/useRoute';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="site-footer__note">
          {APP_NAME} {APP_VERSION}. Everything runs in your browser. Estimates come from a model and
          are not guarantees.
        </p>
        <nav className="site-footer__links" aria-label="Footer">
          <a href={hashForRoute('learn')}>Password guide</a>
          <a href={hashForRoute('privacy')}>Privacy</a>
          <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
            Source
          </a>
          <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">
            Apache-2.0
          </a>
          <a href={ZXCVBN_URL} target="_blank" rel="noopener noreferrer">
            zxcvbn
          </a>
        </nav>
      </div>
    </footer>
  );
}
