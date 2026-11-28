import { useEffect, useRef } from 'react';
import styles from './GoogleSignInButton.module.css';

/** Client ID của ứng dụng OAuth trên Google Cloud, cấu hình trong `.env`. */
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '';
const GSI_SRC = 'https://accounts.google.com/gsi/client';

interface GoogleIdApi {
  initialize: (config: { client_id: string; callback: (res: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

let scriptPromise: Promise<void> | null = null;

/** Nạp thư viện Google Identity Services một lần duy nhất. */
function loadGsi(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = GSI_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error('GSI_LOAD_FAILED'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

interface Props {
  /** Nhận ID token (JWT) do Google cấp sau khi người dùng chọn tài khoản. */
  onCredential: (idToken: string) => void;
  onError: (message: string) => void;
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export default function GoogleSignInButton({ onCredential, onError }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  // Giữ callback mới nhất mà không phải khởi tạo lại nút Google mỗi lần render.
  const latest = useRef({ onCredential, onError });
  useEffect(() => {
    latest.current = { onCredential, onError };
  });

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    loadGsi()
      .then(() => {
        const api = window.google?.accounts?.id;
        const el = holder.current;
        if (cancelled || !api || !el) return;
        api.initialize({
          client_id: CLIENT_ID,
          callback: (res) => latest.current.onCredential(res.credential),
        });
        api.renderButton(el, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'center',
          locale: 'vi',
          width: Math.min(Math.max(el.offsetWidth, 200), 400),
        });
      })
      .catch(() => latest.current.onError('Không tải được Google. Kiểm tra kết nối mạng rồi thử lại.'));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!CLIENT_ID) {
    return (
      <button
        type="button"
        className={styles.fallback}
        onClick={() => onError('Đăng nhập Google chưa được cấu hình (thiếu VITE_GOOGLE_CLIENT_ID).')}
      >
        <GoogleLogo /> Đăng nhập bằng Google
      </button>
    );
  }
  return <div ref={holder} className={styles.holder} />;
}
