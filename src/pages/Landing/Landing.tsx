import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, PlayCircle } from 'lucide-react';
import logo from '@/assets/logo.png';
import hero from '@/assets/hero.jpg';
import { ROUTES } from '@/constants';
import styles from './Landing.module.css';

/** Video giới thiệu hệ thống: https://youtu.be/XYSVd--tsQM */
const INTRO_VIDEO_ID = 'XYSVd--tsQM';

type View = 'video' | 'home' | 'terms';

const TERMS: ReadonlyArray<{ title: string; body: string }> = [
  {
    title: 'Nguyên tắc quản trị tổ ấm và tài khoản',
    body: 'FinNest phân định rõ quyền hạn giữa Chủ hộ (thiết lập danh mục, ngưỡng chi tiêu, duyệt giao dịch) và Thành viên (nhập giao dịch hằng ngày, gửi yêu cầu chi). Mọi thành viên cam kết ghi chép thu chi trung thực vì lợi ích chung của gia đình.',
  },
  {
    title: 'Bảo mật dữ liệu tài chính',
    body: 'Dữ liệu giao dịch, số dư và hình ảnh hóa đơn được bảo vệ khi lưu trữ và truyền tải. Quyền truy cập được kiểm tra theo vai trò của từng thành viên trong gia đình.',
  },
  {
    title: 'Quyền riêng tư và cam kết không bán dữ liệu',
    body: 'FinNest không bán hay chia sẻ thông tin tiêu dùng nội bộ của gia đình bạn cho bên quảng cáo hoặc bên thứ ba. Bạn có quyền yêu cầu xuất báo cáo hoặc xóa dữ liệu cá nhân.',
  },
];

function viewFromPath(pathname: string): View {
  if (pathname === ROUTES.introVideo) return 'video';
  if (pathname === ROUTES.terms) return 'terms';
  return 'home';
}

/**
 * Ba trang nằm cạnh nhau trên một dải ngang: Video | Trang chủ | Điều khoản.
 * Đổi đường dẫn thì cả dải trượt sang trang kế bên (hiệu ứng ở CSS).
 * Component nằm ở route cha nên không bị gắn lại khi đổi trang, nhờ vậy mới có hiệu ứng trượt.
 */
export default function Landing() {
  const { pathname } = useLocation();
  const view = viewFromPath(pathname);

  return (
    <div className={styles.viewport}>
      <div className={styles.track} data-view={view}>
        {/* Trang video (bên trái trang chủ) */}
        <section className={`${styles.panel} ${styles.subPage}`} inert={view !== 'video'} aria-label="Video giới thiệu hệ thống">
          <div className={styles.subHeader}>
            <div className={styles.subHeaderInner}>
              <Link to={ROUTES.home} className={styles.brand}>
                <img src={logo} alt="" className={styles.logo} />
                <span>
                  Fin<span className={styles.accent}>Nest</span>
                </span>
              </Link>
              <Link to={ROUTES.home} className={styles.backLink}>
                Trang chủ <ArrowRight size={18} />
              </Link>
            </div>
          </div>
          <div className={styles.subBody}>
            <h1 className={`${styles.subTitle} ${styles.centerTitle}`}>Video giới thiệu hệ thống</h1>
            {view === 'video' && (
              <div className={styles.videoFrame}>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${INTRO_VIDEO_ID}?autoplay=1&rel=0`}
                  title="Video giới thiệu hệ thống FinNest"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </section>

        {/* Trang chủ */}
        <div className={`${styles.panel} ${styles.home}`} inert={view !== 'home'}>
          <header className={styles.header}>
            <Link to={ROUTES.home} className={styles.brand}>
              <img src={logo} alt="" className={styles.logo} />
              <span>
                Fin<span className={styles.accent}>Nest</span>
              </span>
            </Link>
            <nav className={styles.actions}>
              <Link to={ROUTES.login} className={styles.loginBtn}>
                Đăng nhập
              </Link>
              <Link to={ROUTES.register} className={styles.registerBtn}>
                Đăng ký
              </Link>
            </nav>
          </header>

          <main className={styles.main}>
            <h1 className={styles.title}>Hệ thống quản lý tài chính cá nhân và gia đình</h1>
            <div className={styles.cta}>
              <Link to={ROUTES.introVideo} className={styles.primaryCta}>
                <PlayCircle size={18} /> Video giới thiệu hệ thống
              </Link>
              <Link to={ROUTES.terms} className={styles.secondaryCta}>
                Điều khoản sử dụng
              </Link>
            </div>

            <div className={styles.heroFrame}>
              <img src={hero} alt="Gia đình cùng xem ngân sách trên máy tính bảng" className={styles.hero} />
            </div>
          </main>

          <footer className={styles.footer}>
            <p className={styles.copy}>
              <span>© {new Date().getFullYear()}</span>
              <span className={styles.copyBrand}>FinNest</span>
              <span className={styles.copyDot} aria-hidden="true" />
              <span>Phiên bản ngày {import.meta.env.VITE_BUILD_DATE}</span>
            </p>
          </footer>
        </div>

        {/* Trang điều khoản (bên phải trang chủ) */}
        <section className={`${styles.panel} ${styles.subPage}`} inert={view !== 'terms'} aria-label="Điều khoản sử dụng">
          <div className={styles.subHeader}>
            <div className={styles.subHeaderInner}>
              <Link to={ROUTES.home} className={styles.backLink}>
                <ArrowLeft size={18} /> Trang chủ
              </Link>
              <Link to={ROUTES.home} className={styles.brand}>
                <img src={logo} alt="" className={styles.logo} />
                <span>
                  Fin<span className={styles.accent}>Nest</span>
                </span>
              </Link>
            </div>
          </div>
          <div className={styles.subBody}>
            <h1 className={styles.subTitle}>Điều khoản sử dụng</h1>
            <p className={styles.subLead}>
              Chào mừng bạn đến với FinNest, nền tảng quản lý tài chính cá nhân và gia đình. Khi sử dụng hệ thống, bạn
              đồng ý với các điều khoản dưới đây.
            </p>
            <div className={styles.terms}>
              {TERMS.map((t, i) => (
                <section key={t.title}>
                  <h2>
                    {i + 1}. {t.title}
                  </h2>
                  <p>{t.body}</p>
                </section>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
