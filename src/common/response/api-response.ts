export interface ApiMeta {
  page?: number;
  pageSize?: number;
  total?: number;
  hasNextPage?: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  meta?: ApiMeta;
  error?: ApiError;
}
