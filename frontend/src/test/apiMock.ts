import { AxiosError, type AxiosAdapter } from 'axios';
import { api } from '@/app/config/axiosInstance';

export type ApiRequest = Readonly<{ body: unknown; params: Record<string, unknown>; url: string }>;
type ApiHandler = (request: ApiRequest) => unknown;

/** Answers by `METHOD /path`. A function receives the request and returns the answer. */
export type ApiRoutes = Record<string, unknown>;

export class ApiFailure {
  readonly message: string;
  readonly status: number;

  constructor(status: number, message = 'Server error') {
    this.message = message;
    this.status = status;
  }
}

export class ApiFile {
  readonly content: string;
  readonly mimeType: string;

  constructor(content: string, mimeType: string) {
    this.content = content;
    this.mimeType = mimeType;
  }
}

/** Replaces the network under the API client, so that everything above it runs as in the app. */
export function mockApi(routes: ApiRoutes) {
  const requests: (ApiRequest & { method: string })[] = [];

  const adapter: AxiosAdapter = async (config) => {
    const method = (config.method ?? 'get').toUpperCase();
    const url = config.url ?? '';
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const request = { body, params: config.params ?? {}, url };
    requests.push({ ...request, method });

    const route = routes[`${method} ${url}`];
    const answer = typeof route === 'function' ? (route as ApiHandler)(request) : route;
    const failure =
      answer instanceof ApiFailure
        ? answer
        : route === undefined && new ApiFailure(404, `Not mocked: ${method} ${url}`);

    const response = {
      config,
      data: answer as unknown,
      headers: {} as Record<string, string>,
      status: 200,
      statusText: '',
    };
    if (failure) {
      throw new AxiosError(failure.message, undefined, config, undefined, {
        ...response,
        data: { message: failure.message },
        status: failure.status,
      });
    }
    if (answer instanceof ApiFile) {
      return {
        ...response,
        data: new TextEncoder().encode(answer.content).buffer,
        headers: { 'content-type': answer.mimeType },
      };
    }
    return response;
  };

  api.defaults.adapter = adapter;

  return {
    /** Bodies sent to a route, in order. */
    sentTo: (route: string) =>
      requests.filter(({ method, url }) => `${method} ${url}` === route).map(({ body }) => body),
  };
}
