import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/errorMessage';

export function useLogin() {
  const { login, loginWithGoogle, clearSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Điều hướng sau khi đăng nhập thành công (dùng chung cho mật khẩu và Google). */
  const finish = (session: { role: string }) => {
    if (session.role === 'ADMIN') {
      navigate(from?.startsWith('/admin') ? from : ROUTES.adminDashboard, { replace: true });
    } else {
      // Người dùng thường dùng ứng dụng di động; web hiện chỉ có khu vực quản trị.
      clearSession();
      navigate(ROUTES.userNotice, { replace: true });
    }
  };

  const toMessage = (err: unknown, fallback: string) =>
    err instanceof Error && err.message === 'INVALID_TOKEN'
      ? 'Phản hồi đăng nhập không hợp lệ.'
      : getErrorMessage(err, fallback);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      finish(await login({ username: username.trim(), password }));
    } catch (err) {
      const msg = toMessage(err, 'Đăng nhập thất bại.');
      setError(msg.includes('401') ? 'Sai tên đăng nhập hoặc mật khẩu.' : msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async (idToken: string) => {
    setSubmitting(true);
    setError(null);
    try {
      finish(await loginWithGoogle(idToken));
    } catch (err) {
      setError(toMessage(err, 'Đăng nhập bằng Google thất bại.'));
    } finally {
      setSubmitting(false);
    }
  };

  return { username, setUsername, password, setPassword, submitting, error, setError, handleSubmit, handleGoogle };
}
