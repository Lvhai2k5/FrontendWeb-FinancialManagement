import { useState } from 'react';
import activityLogApi from '@/api/activityLogApi';
import { DEFAULT_PAGE_SIZE } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import type { ActionType, ActivityStatus } from '@/types';
import { downloadCsv } from '@/utils/csv';
import { formatDateTime } from '@/utils/formatDate';
import { getErrorMessage } from '@/utils/errorMessage';

export function useAuditLog() {
  const [keywordInput, setKeywordInput] = useState('');
  const [actionType, setActionType] = useState<ActionType | ''>('');
  const [activityStatus, setActivityStatus] = useState<ActivityStatus | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const keyword = useDebounce(keywordInput.trim());

  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const fetchPage = async (page: number) => {
    const response = await activityLogApi.list({
      page,
      size: DEFAULT_PAGE_SIZE,
      sort: 'logTime,desc',
      keyword: keyword || undefined,
      actionType: actionType || undefined,
      activityStatus: activityStatus || undefined,
      from: from || undefined,
      to: to || undefined,
    });
    return response.data;
  };
  const list = useAsync(
    () => fetchPage(page),
    [page, keyword, actionType, activityStatus, from, to],
  );
  const stats = useAsync(() => activityLogApi.stats().then((r) => r.data), []);

  /** Đổi bộ lọc thì quay về trang đầu. */
  const withReset = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(0);
  };

  const exportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    setExportError(null);
    try {
      const first = await fetchPage(0);
      const rows = [...first.content];
      for (let index = 1; index < first.totalPages; index++) {
        const next = await fetchPage(index);
        rows.push(...next.content);
      }
      if (rows.length !== first.totalElements || new Set(rows.map((row) => row.logId)).size !== rows.length) {
        setExportError('Nhật ký đã thay đổi trong lúc xuất. Vui lòng thử lại.');
        return;
      }
      downloadCsv(
        'activity-log.csv',
        ['logId', 'logTime', 'performedPersonId', 'performedPerson', 'actionType', 'activityStatus', 'ipAddress', 'activityDescription'],
        rows.map((l) => [
          l.logId,
          formatDateTime(l.logTime),
          l.performedPersonId,
          l.performedPersonName,
          l.actionType,
          l.activityStatus,
          l.ipAddress,
          l.activityDescription,
        ]),
      );
    } catch (error) {
      setExportError(getErrorMessage(error));
    } finally {
      setExporting(false);
    }
  };

  return {
    keywordInput, setKeywordInput: withReset(setKeywordInput),
    actionType, setActionType: withReset(setActionType),
    activityStatus, setActivityStatus: withReset(setActivityStatus),
    from, setFrom: withReset(setFrom),
    to, setTo: withReset(setTo),
    page, setPage, list, stats, exportCsv, exporting, exportError, searching: keywordInput.trim() !== keyword,
  };
}
