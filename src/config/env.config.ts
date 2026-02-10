import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export type Environment = 'local' | 'dev' | 'staging' | 'production';

export interface EnvironmentConfig {
  env: Environment;
  baseUrl: string;
  apiBaseUrl: string;
  credentials: {
    username: string;
    password: string;
  };
  apiToken: string;
  timeouts: {
    default: number;
    action: number;
  };
  reporting: {
    enableVideo: boolean;
    enableTrace: boolean;
  };
  workers: number;
}

function getEnvVar(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getEnvVarAsNumber(key: string, fallback: number): number {
  const value = process.env[key];
  return value ? parseInt(value, 10) : fallback;
}

function getEnvVarAsBool(key: string, fallback: boolean): boolean {
  const value = process.env[key];
  if (!value) return fallback;
  return value.toLowerCase() === 'true';
}

export const ENV_CONFIG: EnvironmentConfig = {
  env: (getEnvVar('ENV', 'staging') as Environment),
  baseUrl: getEnvVar('BASE_URL', 'https://the-internet.herokuapp.com'),
  apiBaseUrl: getEnvVar('API_BASE_URL', 'https://jsonplaceholder.typicode.com'),
  credentials: {
    username: getEnvVar('TEST_USERNAME', 'testuser'),
    password: getEnvVar('TEST_PASSWORD', 'testpassword'),
  },
  apiToken: getEnvVar('API_TOKEN', ''),
  timeouts: {
    default: getEnvVarAsNumber('DEFAULT_TIMEOUT', 30000),
    action: getEnvVarAsNumber('ACTION_TIMEOUT', 15000),
  },
  reporting: {
    enableVideo: getEnvVarAsBool('ENABLE_VIDEO', true),
    enableTrace: getEnvVarAsBool('ENABLE_TRACE', true),
  },
  workers: getEnvVarAsNumber('WORKERS', 4),
};
