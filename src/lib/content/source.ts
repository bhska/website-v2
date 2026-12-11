import type {
  Award,
  Certificate,
  Experience,
  GalleryItem,
  PageCopy,
  PageKey,
  Post,
  PostSummary,
  SiteSettings,
  UsesItem,
  Work,
} from './types';

/**
 * Where content comes from. The local adapter reads today's files; a Payload adapter
 * will implement the same interface. Every method returns plain serialisable data.
 * List methods return items in display order (posts newest first).
 */
export interface ContentSource {
  getSiteSettings(): Promise<SiteSettings>;
  getPageCopy(page: PageKey): Promise<PageCopy>;
  listWorks(options?: { highlighted?: boolean }): Promise<Work[]>;
  listExperiences(): Promise<Experience[]>;
  listAwards(): Promise<Award[]>;
  listCertificates(): Promise<Certificate[]>;
  listGalleryItems(): Promise<GalleryItem[]>;
  listUsesItems(): Promise<UsesItem[]>;
  listPosts(): Promise<PostSummary[]>;
  getPost(slug: string): Promise<Post | null>;
}
