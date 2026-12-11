import { CmsImage } from '@/components/common/cms-image';
import { Badge } from '@/components/ui/badge';
import type { Person, ContactLink } from '@/lib/content/types';

type AuthorBoxProps = {
  person: Person;
  links: ContactLink[];
};

// Who wrote the post, from Site Settings: avatar, name, role, bio and the social profiles.
export const AuthorBox = ({ person, links }: AuthorBoxProps) => (
  <aside
    aria-label="About the author"
    className="mt-6 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-start"
  >
    <div className="relative size-16 shrink-0 overflow-hidden rounded-full border bg-neutral-200/40">
      <CmsImage
        media={person.avatar}
        alt={person.name}
        fill
        sizes="64px"
        className="object-cover"
      />
    </div>

    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-col">
        <span className="font-mono text-lg font-medium">{person.name}</span>
        <span className="text-muted-foreground text-xs">{person.role}</span>
      </div>

      {person.bio && <p className="prose !w-full text-sm">{person.bio}</p>}

      {links.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {links.map((link, index) => (
            // Names and URLs are not unique in Site Settings, so the position is part of the key.
            // biome-ignore lint/suspicious/noArrayIndexKey: the list is static and never reordered
            <li key={`${index}-${link.url}`}>
              <Badge variant="outline" asChild>
                <a
                  href={link.url}
                  {...(link.url.startsWith('mailto:')
                    ? {}
                    : { target: '_blank', rel: 'noopener noreferrer' })}
                >
                  {link.name}
                </a>
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  </aside>
);
