import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Headset, ShieldAlert, Users } from 'lucide-react';
import Badge from '@/components/common/Badge';
import LineChart from '@/components/common/LineChart';
import StateBlock from '@/components/common/StateBlock';
import StatCard from '@/components/common/StatCard';
import PageHeader from '@/components/layout/PageHeader';
import { ROUTES } from '@/constants';
import { formatNumber } from '@/utils/formatNumber';
import { formatRelative } from '@/utils/formatDate';
import { RANGE_OPTIONS, useDashboard } from './useDashboard';
import styles from './AdminDashboard.module.css';

export default function AdminDashboard() {
  const d = useDashboard();
  const s = d.data;
  const [showCustom, setShowCustom] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const today = new Date();
  const toDateInput = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const maxDate = toDateInput(today);
  const earliest = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 89);
  const minDate = toDateInput(earliest);
  const validRange = !!from && !!to && from >= minDate && to <= maxDate && from <= to;

  return (
    <>
      <PageHeader
        title="Tổng quan hệ thống"
        actions={
          <div className={styles.rangeControls}>
          <div className={styles.range} role="group" aria-label="Khoảng thời gian biểu đồ">
            {RANGE_OPTIONS.map((o) => (
              <button
                key={o.days}
                aria-pressed={!d.customRange && !showCustom && d.days === o.days}
                className={`${styles.rangeBtn} ${!d.customRange && !showCustom && d.days === o.days ? styles.rangeOn : ''}`}
                onClick={() => { setShowCustom(false); d.selectPreset(o.days); }}
              >
                {o.label}
              </button>
            ))}
            <button className={`${styles.rangeBtn} ${showCustom || d.customRange ? styles.rangeOn : ''}`} aria-expanded={showCustom} onClick={() => setShowCustom(!showCustom)}>Tùy chọn ngày</button>
          </div>
          {showCustom && <form className={styles.customRange} onSubmit={(event) => { event.preventDefault(); if (validRange) { d.selectRange(from, to); setShowCustom(false); } }}>
            <label>Từ ngày<input type="date" min={minDate} max={maxDate} value={from} onChange={(event) => setFrom(event.target.value)} required /></label>
            <label>Đến ngày<input type="date" min={minDate} max={maxDate} value={to} onChange={(event) => setTo(event.target.value)} required /></label>
            <button type="submit" disabled={!validRange}>Áp dụng</button>
            <span>Chọn trong 90 ngày gần nhất.</span>
          </form>}
          </div>
        }
      />

      <StateBlock loading={d.loading && !s} error={d.error} onRetry={d.reload} />

      {s && (
        <>
          <div className={styles.stats}>
            <StatCard
              label="Tổng số tài khoản"
              value={formatNumber(s.accounts.total)}
              icon={<Users size={18} />}
              footer={
                <>
                  <span>Active: <b>{formatNumber(s.accounts.active)}</b></span>
                  <span>Khóa: <b className={styles.danger}>{formatNumber(s.accounts.inactive)}</b></span>
                </>
              }
            />
            <StatCard
              label="Tickets chờ xử lý"
              value={formatNumber(s.tickets.submitted + s.tickets.viewed)}
              unit="phiếu"
              tone="info"
              icon={<Headset size={18} />}
              footer={
                <>
                  <span>Chờ: <b>{s.tickets.submitted}</b></span>
                  <span>Đang xem: <b>{s.tickets.viewed}</b></span>
                </>
              }
            />
            <StatCard
              label="Đăng nhập thất bại (24h)"
              value={formatNumber(s.failedLogins24h)}
              unit="lượt"
              tone="danger"
              icon={<ShieldAlert size={18} />}
              footer="Trong 24 giờ gần nhất"
            />
          </div>

          <div className={styles.grid}>
            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Đăng ký &amp; Bảo mật</h2>
              {d.customRange && <p className={styles.rangeNote}>Biểu đồ từ {d.customRange.from.split('-').reverse().join('/')} đến {d.customRange.to.split('-').reverse().join('/')}. Các chỉ số tổng quan và nhật ký gần đây không thay đổi theo khoảng ngày.</p>}
              {d.labels.length === 0 ? (
                <StateBlock empty emptyText="Chưa có dữ liệu trong khoảng này." />
              ) : (
                <LineChart
                  labels={d.labels}
                  series={[
                    { name: 'Tài khoản mới', color: '#2563eb', values: d.newAccounts },
                    { name: 'Đăng nhập thất bại', color: '#dc2626', values: d.failedLogins },
                    ...(d.successfulLogins
                      ? [{ name: 'Đăng nhập thành công', color: '#07845e', values: d.successfulLogins }]
                      : []),
                  ]}
                />
              )}
              {d.labels.length > 0 && !d.successfulLogins && (
                <p className={styles.rangeNote}>Chưa có số liệu đăng nhập thành công theo ngày.</p>
              )}
              <div className={styles.quick}>
                <Link to={ROUTES.adminAccounts} className={styles.quickItem}>
                  Quản lý tài khoản <ArrowRight size={16} />
                </Link>
                <Link to={ROUTES.adminSupport} className={styles.quickItem}>
                  Xử lý phiếu hỗ trợ <ArrowRight size={16} />
                </Link>
                <Link to={ROUTES.adminAudit} className={styles.quickItem}>
                  Tra cứu nhật ký <ArrowRight size={16} />
                </Link>
              </div>
            </section>

            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Nhật ký hoạt động gần đây</h2>
              {s.recentLogs.length === 0 ? (
                <StateBlock empty emptyText="Chưa có hoạt động." />
              ) : (
                <ul className={styles.timeline}>
                  {s.recentLogs.map((log) => (
                    <li key={log.logId} className={`${styles.log} ${log.activityStatus === 'FAILED' ? styles.logFail : ''}`}>
                      <div className={styles.logTop}>
                        <span className={styles.logId}>#LOG-{log.logId}</span>
                        <span className={styles.logTime}>{formatRelative(log.logTime)}</span>
                      </div>
                      <div className={styles.logDesc}>{log.activityDescription}</div>
                      <div className={styles.logMeta}>
                        <Badge tone={log.activityStatus === 'FAILED' ? 'danger' : 'primary'}>{log.actionType}</Badge>
                        <span>{log.performedPersonName ?? 'Không xác định'} · {log.ipAddress}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <Link to={ROUTES.adminAudit} className={styles.more}>
                Mở nhật ký đầy đủ <ArrowRight size={16} />
              </Link>
            </section>
          </div>
        </>
      )}
    </>
  );
}
