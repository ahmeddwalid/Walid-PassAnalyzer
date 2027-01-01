import type { ReactNode } from 'react';
import { Icon, type IconName } from '../Icon';

interface PageHeaderProps {
  title: string;
  description: ReactNode;
  icon?: IconName;
  actions?: ReactNode;
}

export function PageHeader({ title, description, icon, actions }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header__text">
        <h1 id="page-title" className="page-header__title">
          {icon ? (
            <span className="page-header__icon" aria-hidden="true">
              <Icon name={icon} size={20} />
            </span>
          ) : null}
          {title}
        </h1>
        <p className="page-header__description">{description}</p>
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </header>
  );
}
