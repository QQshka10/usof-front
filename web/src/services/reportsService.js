import api from './api';

export const reportsService = {
  createReport: (reportData) => api.post('/reports', reportData),
  getAllReports: () => api.get('/reports'),
  updateReportStatus: (reportId, status) => api.patch(`/reports/${reportId}`, { status })
};