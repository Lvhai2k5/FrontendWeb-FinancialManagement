import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Lock, User } from 'lucide-react';
import hero from '@/assets/hero.jpg';
import Button from '@/components/common/Button';
import GoogleSignInButton from '@/components/common/GoogleSignInButton';
import TextField from '@/components/common/TextField';
import AuthLayout from '@/components/layout/AuthLayout';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useLogin } from './useLogin';
import styles from './Login.module.css';

function Aside() {
  return <img src={hero} alt="" className={styles.asideImg} />;
}

export default function Login() {
  const { session } = useAuth();
  const f = useLogin();

  if (session?.role === 'ADMIN') return <Navigate to={ROUTES.adminDashboard} replace />;

  return (
    <AuthLayout aside={<Aside />} showHomeLink>
      <div className={styles.heading}>
        <h1 className={styles.title}>Chào mừng trở lại</h1>
      </div>

      <form className={styles.form} onSubmit={f.handleSubmit} noValidate>
        <TextField
          label="Tên tài khoản"
          icon={<User size={18} />}
          placeholder="Nhập tên tài khoản"
          autoComplete="username"
          value={f.username}
          onChange={(e) => f.setUsername(e.target.value)}
        />
        <TextField
          label="Mật khẩu"
          type="password"
          revealable
          icon={<Lock size={18} />}
          placeholder="••••••••"
          autoComplete="current-password"
          value={f.password}
          onChange={(e) => f.setPassword(e.target.value)}
        />
        {f.error && (
          <p className={styles.error} role="alert">
            {f.error}
          </p>
        )}
        <Button type="submit" variant="primary" size="lg" block loading={f.submitting} className={styles.submit}>
          Đăng nhập ngay <ArrowRight size={18} />
        </Button>
      </form>

      <div className={styles.divider}>
        <span>hoặc</span>
      </div>
      <GoogleSignInButton onCredential={f.handleGoogle} onError={f.setError} />

      <p className={styles.switch}>
        Chưa có tài khoản <strong className={styles.brandName}>FinNest</strong>? <Link to={ROUTES.register}>Đăng ký ngay</Link>
      </p>
    </AuthLayout>
  );
}
