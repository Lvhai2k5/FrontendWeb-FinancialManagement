import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import logo from '@/assets/logo.png';
import { ROUTES } from '@/constants';
import styles from './AuthLayout.module.css';

interface Props {
  /** Nhãn nhỏ bên phải (tùy chọn). */
  badge?: string;
  children: ReactNode;
  /** Panel giới thiệu bên trái (chỉ trang đăng nhập). */
  aside?: ReactNode;
  wide?: boolean;
  showHomeLink?: boolean;
}

export default function AuthLayout({ badge, children, aside, wide = false, showHomeLink = false }: Props) {
  return (
    <div className={`${styles.page} ${showHomeLink ? styles.pageWithHome : ''}`}>
      {showHomeLink && <Link to={ROUTES.home} className={styles.homeLink}><ArrowLeft size={16} aria-hidden="true" /> Trang chủ</Link>}
      <div className={`${styles.card} ${aside ? styles.split : ''} ${wide ? styles.wide : ''}`}>
        {aside && <section className={styles.aside}>{aside}</section>}
        <section className={styles.form}>
          <div className={styles.brandRow}>
            <Link to={ROUTES.home} className={styles.brand}>
              <img src={logo} alt="" className={styles.logo} />
              <span>
                Fin<span className={styles.accent}>Nest</span>
              </span>
            </Link>
            {badge && <span className={styles.pill}>{badge}</span>}
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}
