export type ApiSuccess<T> = {
  success: true;
  data: T;
  pagination?: Pagination;
};

export type ApiErrorBody = {
  success: false;
  error: { code: string; message: string };
};

export type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type HelpRequest = {
  _id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  urgency: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'solved';
  creator: string;
  creatorName?: string;
  helper: string | null;
  helperName?: string;
  createdAt?: string;
  updatedAt?: string;
};
