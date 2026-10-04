import apiClient from './client';
import type { OracleDocument } from '../../types/document';

export const documentApi = {
  async getDocuments(): Promise<OracleDocument[]> {
    const { data } = await apiClient.get<OracleDocument[]>('/documents');
    return data;
  },
  async uploadDocument(file: File): Promise<OracleDocument> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<OracleDocument>('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
