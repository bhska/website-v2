# bhsk.dev

The personal portfolio and blog of Azra Muhammad Bhaskarogra. A single owner edits all content. Content lives in an embedded CMS (see `docs/adr/0001`) and is read only through the `src/lib/content` seam (see `docs/adr/0003`).

## Content

**Post**:
A dated article on the blog, written in one language and marked with that language.
_Avoid_: Article, blog entry

**Work**:
A project the owner delivered for a client or for themselves, shown in the work list and on its own page.
_Avoid_: Project, portfolio item

**Highlighted Work**:
A Work flagged to appear on the home page.
_Avoid_: Featured project

**Experience**:
A role the owner held at an organisation over a start and optional end date.
_Avoid_: Job, position, career entry

**Award**:
A recognition granted to the owner by an organisation in a given year.
_Avoid_: Prize, achievement

**Certificate**:
A completed course or exam credential, optionally verifiable by a credential URL or ID.
_Avoid_: Achievement, credential (as the noun for the whole item)

**Gallery Item**:
A photo with a short label and an optional long caption. The short label is what the home page 3D gallery shows.
_Avoid_: Photo, picture

**Uses Item**:
A tool, piece of software or gear the owner uses, listed on the uses page.
_Avoid_: Stack item

**Page Copy**:
The editable hero title, description and SEO fields of a fixed page such as home, about or work.
_Avoid_: Page content, static text

**Media**:
An uploaded image, stored in the R2 bucket under `cms/` and always carrying alt text. Posts, Works, Experiences, Certificates, Gallery Items, Uses Items and Site Settings point at Media. A Media still in use cannot be deleted.
_Avoid_: Asset, file, upload (as the noun)

**Site Settings**:
The single record holding the owner's identity, social profiles, contact links, navigation and site-wide SEO defaults.
_Avoid_: Config, globals

## Publishing

**Draft**:
An unpublished version of an entry, visible only to the owner and in preview.

**Scheduled Publish**:
A Draft set to become published at a future date. On the current hosting plan it is applied at most once a day.

**Slug**:
The stable URL segment of a Post or Work. Changing it leaves a redirect from the old URL.
_Avoid_: Permalink, handle

**Live Preview**:
The admin view that shows the public page of a Post or Work beside its form at mobile and desktop widths. It shows the unsaved draft when the Payload content source is enabled: the iframe goes through `/api/draft`, which turns on Next.js draft mode for the signed-in owner, and the page refreshes when the editor saves or autosaves. Draft mode then stays on in that browser for the rest of the session. Outside the iframe, every page shows a bar at the bottom that says so and links to `/api/draft/disable`, and lists mark entries with no published version with a Draft badge. The RSS feed and the sitemap always read published content only, so drafts and unpublished edits never reach them.
