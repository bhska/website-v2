'use client';

import { CmsImage } from '@/components/common/cms-image';
import { DraftBadge } from '@/components/common/draft-badge';
import { Badge } from '@/components/ui/badge';
import type { PostSummary } from '@/lib/content/types';
import { formatDate } from '@/lib/date';
import { tagPath, uniqueTags } from '@/lib/post-tags';
import Link from 'next/link';

interface PostProps {
  post: PostSummary;
  thumbnail: boolean;
}

const MAX_TAGS = 3;

// The title link covers the whole card (`after:absolute after:inset-0`), and the tag links sit
// above it, so the card stays one click target without nesting a link in a link.
export default function Post({ post, thumbnail }: PostProps) {
  const tags = uniqueTags(post.tags).slice(0, MAX_TAGS);

  return (
    <div className="group relative flex w-full p-1">
      <div className="flex w-full justify-center">
        {post.image && thumbnail && (
          <div className="relative hidden aspect-video w-40 shrink-0 sm:block">
            <CmsImage
              fill
              media={post.image}
              sizes="160px"
              className="decoration-muted-foreground object-cover"
            />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col items-center gap-2 p-3 transition-colors duration-150 group-hover:bg-neutral-200">
          <h2 className="line-clamp-3 text-center font-mono text-2xl font-medium break-words">
            <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
              {post.title}
            </Link>
          </h2>
          <span className="flex items-center gap-2 text-xs">
            {post.draft && <DraftBadge />}
            {post.publishedAt && formatDate(post.publishedAt, false)}
          </span>
          {tags.length > 0 && (
            <div className="relative z-10 flex flex-wrap justify-center gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="outline" asChild>
                  <Link href={tagPath(tag)}>{tag}</Link>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
