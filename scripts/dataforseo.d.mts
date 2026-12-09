export const DATAFORSEO_BASE_URL: string;
export const DEFAULT_LOCATION_CODE: number;
export const DEFAULT_LANGUAGE_CODE: string;

export interface DataForSeoCredentials {
  login: string;
  password: string;
  source: string;
}

export interface DataForSeoRequestSpec {
  method: "GET" | "POST";
  path: string;
  body?: Array<Record<string, unknown>>;
}

export function resolveDataForSeoCredentials(options?: {
  env?: Record<string, string | undefined>;
  credentialsFile?: string;
}): DataForSeoCredentials;

export function buildBasicAuthHeader(login: string, password: string): string;

export function parseCliArgs(argv?: string[]): {
  command: string;
  args: string[];
  raw: boolean;
};

export function buildCommandRequest(command: string, rawArgs?: string[]): DataForSeoRequestSpec;

export function callDataForSeo(
  requestSpec: DataForSeoRequestSpec,
  options?: {
    credentials?: { login: string; password: string };
    fetchImpl?: typeof fetch;
    baseUrl?: string;
    env?: Record<string, string | undefined>;
    credentialsFile?: string;
  }
): Promise<Record<string, unknown>>;

export function summarizeResponse(command: string, payload: Record<string, unknown>): Record<string, unknown>;
