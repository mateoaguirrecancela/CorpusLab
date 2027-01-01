export type SliceResponseDto<T> = {
  content: T[];
  first: boolean;
  last: boolean;
  number: number;
  size: number;
  numberOfElements: number;
  empty: boolean;
};

export type SliceResponse<T> = SliceResponseDto<T>;
