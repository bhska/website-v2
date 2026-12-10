'use client';

import { CmsImage } from '@/components/common/cms-image';
import { Badge } from '@/components/ui/badge';
import type { PostSummary } from '@/lib/content/types';
import { formatDate } from '@/lib/date';
import Link from 'next/link';

interface PostProps {
  post: PostSummary;
  thumbnail: boolean;
}

export default function Post({ post, thumbnail }: PostProps) {
  return (
    <Link key={post.slug} href={`/blog/${post.slug}`} className="group flex w-full p-1">
      <div className="flex w-full justify-center">
        {post.image && thumbnail && (
          <CmsImage
            width={20}
            height={640}
            media={post.image}
            className="decoration-muted-foreground"
          />
        )}

        <div className="relative flex flex-1 flex-col items-center gap-2 p-3 transition-colors duration-150 group-hover:bg-neutral-200">
          <h2 className="font-mono text-2xl font-medium">{post.title}</h2>
          <span className="text-xs">{post.publishedAt && formatDate(post.publishedAt, false)}</span>
          {post.tags.length > 0 && (
            <div className="flex gap-2">
              {post.tags.map((tag, index) =>
                index < 3 ? (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ) : null,
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
