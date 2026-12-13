import { cn } from '@/lib/utils';
import { listPosts } from '@/lib/content';
import Post from './post';
import { Cross, Section } from '@/components/common/section';
import type { PostSummary } from '@/lib/content/types';

interface PostsProps {
  range?: [number] | [number, number];
  columns?: '1' | '2' | '3';
  thumbnail?: boolean;
  // Show these posts instead of every post.
  posts?: PostSummary[];
  // Shown when there is nothing to list. Without it an empty list renders nothing.
  emptyMessage?: string;
}

export async function Posts({
  range,
  columns = '1',
  thumbnail = false,
  posts,
  emptyMessage,
}: PostsProps) {
  const sortedBlogs = posts ?? (await listPosts());

  const displayedBlogs = range
    ? sortedBlogs.slice(range[0] - 1, range.length === 2 ? range[1] : sortedBlogs.length)
    : sortedBlogs;

  return (
    <>
      {displayedBlogs.length === 0 && emptyMessage && (
        <p className="text-muted-foreground p-6 text-center text-sm">{emptyMessage}</p>
      )}
      {displayedBlogs.length > 0 && (
        <div
          className={cn('relative grid grid-cols-1', columns !== '1' && `md:grid-cols-${columns}`)}
        >
          <div className="absolute -top-3 -left-3 z-10 hidden h-6 min-[67rem]:block">
            <Cross />
          </div>
          <div className="absolute -top-3 -right-3 z-10 hidden h-6 min-[67rem]:block">
            <Cross />
          </div>

          {displayedBlogs.map((post, index) => (
            <Section
              key={post.slug}
              className={cn(
                'bg-backdrop relative flex w-full justify-center gap-8 border-t shadow-none',
                index === displayedBlogs.length - 1 && 'border-b',
              )}
            >
              <Post key={post.slug} post={post} thumbnail={thumbnail} />
            </Section>
          ))}
        </div>
      )}
    </>
  );
}
