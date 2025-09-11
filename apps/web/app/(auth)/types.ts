export interface ErrorResponse {
  message: string;
  response?: {
    data: {
      error: string;
      path: string;
      statusCode: number;
      timestamp: string;
      details?: any;
    };
  };
}
