/**
 * Puertos (interfaces) que la UI usa. La implementación concreta
 * (mock en memoria o HTTP contra Django) se inyecta en infrastructure/container.ts.
 * La UI nunca importa fetch ni localStorage directamente.
 */
import type {
  Account, Category, ID, PostFilters, PostResponseView, PostView,
  SessionView, Subject, TutorProfile, PublicAccount,
} from './types';
import type { PostDraft } from './rules';

export interface RegisterInput {
  fullName: string;
  institutionalEmail: string;
  password: string;
  faculty?: string;
  interestCategoryIds: ID[];
  consent: boolean;
}

export interface AuthRepository {
  currentAccount(): Promise<Account | null>;
  login(email: string, password: string): Promise<Account>;
  register(input: RegisterInput): Promise<Account>;
  logout(): Promise<void>;
}

export interface CatalogRepository {
  categories(): Promise<Category[]>;
  subjects(): Promise<Subject[]>;
}

export interface PostRepository {
  list(filters?: PostFilters): Promise<PostView[]>;
  get(id: ID): Promise<PostView>;
  create(authorId: ID, draft: PostDraft): Promise<PostView>;
  cancel(actorId: ID, postId: ID): Promise<void>;
  responses(actorId: ID, postId: ID): Promise<PostResponseView[]>;
  respond(actorId: ID, postId: ID, message: string): Promise<void>;
  withdraw(actorId: ID, responseId: ID): Promise<void>;
  /** Acepta una postulación: crea/actualiza la tutoría y verifica cruces (BR-09, BR-10). */
  accept(actorId: ID, responseId: ID): Promise<void>;
  myResponses(actorId: ID): Promise<(PostResponseView & { post: PostView })[]>;
}

export interface SessionRepository {
  mine(accountId: ID): Promise<SessionView[]>;
  cancel(accountId: ID, sessionId: ID): Promise<void>;
}

export interface ProfileRepository {
  publicAccount(id: ID): Promise<PublicAccount & { tutorProfile?: TutorProfile }>;
  saveTutorProfile(accountId: ID, profile: Pick<TutorProfile, 'bio' | 'subjectIds' | 'availability' | 'active'>): Promise<Account>;
  setActiveRole(accountId: ID, role: Account['activeRole']): Promise<Account>;
}

export interface Repositories {
  auth: AuthRepository;
  catalog: CatalogRepository;
  posts: PostRepository;
  sessions: SessionRepository;
  profiles: ProfileRepository;
}
