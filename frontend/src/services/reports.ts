import { api } from '@/services/api';
import { ReportOverview } from '@/types';

export async function fetchReportOverview(params: {
  from: string;
  to: string;
  professionalId?: string;
}): Promise<ReportOverview> {
  const res = await api.get('/admin/reports/overview', { params });
  return res.data.data;
}
