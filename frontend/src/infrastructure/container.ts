/**
 * Raíz de composición: el único lugar que sabe qué implementación se usa.
 */
import type { Repositories } from '@/domain/ports';
import { createHttpRepositories } from './http/HttpRepositories';
import { createMockRepositories } from './mock/MockRepositories';

const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

export const usingMock = !apiUrl;
export const repositories: Repositories = apiUrl ? createHttpRepositories(apiUrl) : createMockRepositories();
