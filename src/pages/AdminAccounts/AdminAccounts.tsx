import { useState } from 'react';
import { Lock, LockOpen, RefreshCw, Search, ShieldCheck, UserCheck, Users } from 'lucide-react';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import StateBlock from '@/components/common/StateBlock';
import StatCard from '@/components/common/StatCard';
import PageHeader from '@/components/layout/PageHeader';
import { formatNumber } from '@/utils/formatNumber';
import { useAccounts, type AccountTab } from './useAccounts';
import table from '@/components/common/Table.module.css';
import styles from './AdminAccounts.module.css';

function AccountAvatar({ name, avatar, className }: { name: string; avatar: string | null; className: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!avatar || avatar === failedUrl) {
    return <span className={className}>{name.slice(0, 1).toUpperCase()}</span>;
  }
  return <img src={avatar} alt="" className={className} onError={() => setFailedUrl(avatar)} />;
}

export default function AdminAccounts() {
  const a = useAccounts();
  const stats = a.stats.error ? null : a.stats.data;
  const page = a.list.data;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = page?.content.find((account) => account.accountId === selectedId);

  const tabs: Array<{ key: AccountTab; label: string; count?: number }> = [
    { key: 'all', label: 'Tất cả', count: stats?.total },
    { key: 'active', label: 'Đang hoạt động', count: stats?.active },
    { key: 'inactive', label: 'Đang bị khóa', count: stats?.inactive },
    { key: 'admin', label: 'Quản trị viên', count: stats?.admins },
  ];

  const locking = a.target?.accountStatus === 'ACTIVE';

  return (
    <>
      <PageHeader
        title="Quản lý Tài khoản"
        subtitle={stats ? `${formatNumber(stats.total)} tài khoản` : undefined}
      />

      <div className={table.statGrid}>
        <StatCard label="Tổng người dùng" value={formatNumber(stats?.total ?? 0)} icon={<Users size={18} />} />
        <StatCard label="Đang hoạt động" value={formatNumber(stats?.active ?? 0)} tone="success" icon={<UserCheck size={18} />} />
        <StatCard label="Tài khoản bị khóa" value={formatNumber(stats?.inactive ?? 0)} tone="danger" icon={<Lock size={18} />} />
        <StatCard label="Quản trị viên" value={formatNumber(stats?.admins ?? 0)} tone="info" icon={<ShieldCheck size={18} />} />
      </div>

      <div className={styles.tabs} role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={a.tab === t.key}
            className={`${styles.tab} ${a.tab === t.key ? styles.tabOn : ''}`}
            onClick={() => a.changeTab(t.key)}
          >
            {t.label}
            {t.count !== undefined && <span className={styles.count}>{formatNumber(t.count)}</span>}
          </button>
        ))}
      </div>

      <div className={table.toolbar}>
        <label className={table.search}>
          <Search size={18} />
          <input
            placeholder="Tìm theo username, họ tên, email hoặc số điện thoại…"
            value={a.keywordInput}
            onChange={(e) => a.changeKeyword(e.target.value)}
          />
        </label>
        <Button variant="outline" icon={<RefreshCw size={16} />} onClick={a.list.reload} aria-label="Làm mới">
          Làm mới
        </Button>
      </div>

      <div className={table.card}>
        <StateBlock
          loading={a.list.loading && !page}
          error={a.list.error}
          empty={!!page && page.content.length === 0}
          emptyText="Không có tài khoản phù hợp."
          onRetry={a.list.reload}
        />
        {page && page.content.length > 0 && (
          <>
            <div className={table.scroll}>
              <table className={table.table}>
                <thead>
                  <tr>
                    <th>Người dùng</th>
                    <th>Liên hệ</th>
                  </tr>
                </thead>
                <tbody>
                  {page.content.map((acc) => (
                    <tr key={acc.accountId} className={styles.accountRow} tabIndex={0} aria-label={`Xem chi tiết tài khoản ${acc.name}`} onClick={() => setSelectedId(acc.accountId)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedId(acc.accountId); } }}>
                      <td>
                        <div className={styles.person}>
                          <AccountAvatar name={acc.name} avatar={acc.avatar} className={styles.avatar} />
                          <div>
                            <div className={styles.name}>{acc.name}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>{acc.email}</div>
                        <div className={styles.sub}>{acc.phone}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={table.footer}>
              <span>
                Hiển thị {page.number * page.size + 1} – {page.number * page.size + page.content.length} /{' '}
                {formatNumber(page.totalElements)}
              </span>
              <Pagination page={page.number} totalPages={page.totalPages} onChange={a.setPage} />
            </div>
          </>
        )}
      </div>

      <Modal open={!!selected} title="Chi tiết tài khoản" onClose={() => setSelectedId(null)} footer={
        <>
          <Button variant="outline" onClick={() => setSelectedId(null)}>Đóng</Button>
          {selected && selected.accountRole !== 'ADMIN' && (
            <Button variant={selected.accountStatus === 'ACTIVE' ? 'danger' : 'success'}
              icon={selected.accountStatus === 'ACTIVE' ? <Lock size={14} /> : <LockOpen size={14} />}
              onClick={() => { a.requestToggle(selected); setSelectedId(null); }}>
              {selected.accountStatus === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
            </Button>
          )}
        </>
      }>
        {selected && (
          <div className={styles.detailContent}>
            <div className={styles.detailProfile}>
              <AccountAvatar name={selected.name} avatar={selected.avatar} className={styles.detailAvatar} />
              <div><div className={styles.detailName}>{selected.name}</div><div className={styles.sub}>@{selected.username}</div></div>
            </div>
            <dl className={styles.details}>
              <div><dt>Email</dt><dd>{selected.email || 'Chưa cập nhật'}</dd></div>
              <div><dt>Số điện thoại</dt><dd>{selected.phone || 'Chưa cập nhật'}</dd></div>
              <div><dt>Vai trò tài khoản</dt><dd><Badge tone={selected.accountRole === 'ADMIN' ? 'primary' : 'neutral'}>{selected.accountRole === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}</Badge></dd></div>
              <div><dt>Trạng thái</dt><dd><Badge dot tone={selected.accountStatus === 'ACTIVE' ? 'success' : 'danger'}>{selected.accountStatus === 'ACTIVE' ? 'Đang hoạt động' : 'Đã khóa'}</Badge></dd></div>
            </dl>
            <section className={styles.familySection} aria-label="Tổ ấm">
              <h4>Tổ ấm <span>({selected.families.length})</span></h4>
              {selected.families.length === 0 ? <p className={styles.sub}>Chưa tham gia tổ ấm nào</p> : selected.families.map((family) => (
                <div className={styles.familyCard} key={family.familyId}>
                  <div className={styles.familyName}>{family.name}</div>
                  <div className={styles.familyMeta}>{family.memberCount} thành viên · {family.familyMemberRole === 'OWNER' ? 'Chủ hộ' : 'Thành viên'}</div>
                </div>
              ))}
            </section>
          </div>
        )}
      </Modal>

      <Modal
        open={!!a.target}
        title={locking ? 'Khóa tài khoản?' : 'Mở khóa tài khoản?'}
        onClose={a.cancelToggle}
        footer={
          <>
            <Button variant="outline" onClick={a.cancelToggle} disabled={a.acting}>
              Hủy
            </Button>
            <Button variant={locking ? 'danger' : 'primary'} loading={a.acting} onClick={a.confirmToggle}>
              {locking ? 'Khóa tài khoản' : 'Mở khóa'}
            </Button>
          </>
        }
      >
        <p>
          {locking
            ? 'Tài khoản sẽ chuyển sang Inactive và không thể đăng nhập.'
            : 'Tài khoản sẽ chuyển sang Active và đăng nhập lại được.'}{' '}
          Thao tác được ghi vào nhật ký hoạt động.
        </p>
        {a.target && (
          <p className={styles.modalTarget}>
            <b>{a.target.name}</b> (@{a.target.username})
          </p>
        )}
        {a.actionError && <p className={styles.modalError}>{a.actionError}</p>}
      </Modal>
    </>
  );
}
