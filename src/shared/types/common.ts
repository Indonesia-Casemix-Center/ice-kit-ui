export type Paging = {
  totalPages: number;
  totalElement: number;
  page: number;
  size: number;
  hasNext: boolean;
  hasPrevious: boolean;
};

export type CommonResponse<T> = {
  statusCode: number;
  message: string;
  data: T;
  paging: Paging;
};
