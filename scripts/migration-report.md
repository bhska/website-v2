# Content migration report

Written by `scripts/migrate-content.ts`. It lists every edit made to the content while it moved
from the files in the repository to Payload, and a few things that look wrong but were left
alone. Review it, and fix anything you disagree with in the admin.

## What was imported

| Collection | Records |
| --- | --- |
| works | 36 |
| experiences | 6 |
| awards | 8 |
| certificates | 46 |
| gallery-items | 10 |
| posts | 2 |
| media (distinct images) | 135 |
| site-settings, page-copy | 1 each |

## Cleanup changes

### Tech stack names unified (32)

| Record | Before | After |
| --- | --- | --- |
| Work: AI4CEO | Nextjs | Next.js |
| Work: AI4CEO | Typescript | TypeScript |
| Work: Patroli Satpam | Nextjs | Next.js |
| Work: Patroli Satpam | Typescript | TypeScript |
| Work: Baleharjo Village Web Profile | Nextjs | Next.js |
| Work: Baleharjo Village Web Profile | Typescript | TypeScript |
| Work: Informatics Project - Company Profile | Nextjs | Next.js |
| Work: Informatics Project - Company Profile | Typescript | TypeScript |
| Work: Mulo - Finance App | Typescript | TypeScript |
| Work: Meubel Commerce | Nextjs | Next.js |
| Work: Meubel Commerce | Typescript | TypeScript |
| Work: Eradika - Instagram-inspired Forum | Nextjs | Next.js |
| Work: Eradika - Instagram-inspired Forum | Typescript | TypeScript |
| Work: I-Gate Ticketing Platform | Nextjs | Next.js |
| Work: I-Gate Ticketing Platform | Typescript | TypeScript |
| Work: Monoxide | Nextjs | Next.js |
| Work: Monoxide | Typescript | TypeScript |
| Work: Informatics Ongoing Story | Nextjs | Next.js |
| Work: Informatics Ongoing Story | Typescript | TypeScript |
| Work: HaiDafam Hospitality PWA | Nextjs | Next.js |
| Work: HaiDafam Hospitality PWA | Typescript | TypeScript |
| Work: HaiDafam Hospitality Dashboard | Typescript | TypeScript |
| Work: Warung v2 - PWA | Nextjs | Next.js |
| Work: Warung v2 - PWA | Typescript | TypeScript |
| Work: Aspiration App | Nextjs | Next.js |
| Work: Aspiration App | Typescript | TypeScript |
| Work: Arus - Hospital Online Queue | Nextjs | Next.js |
| Work: Arus - Hospital Online Queue | Javascript | JavaScript |
| Work: Warung - PWA | Nextjs | Next.js |
| Work: Warung - PWA | Typescript | TypeScript |
| Work: NewsFeed - News App | Nextjs | Next.js |
| Work: NewsFeed - News App | Typescript | TypeScript |

### Typos fixed (2)

| Record | Before | After |
| --- | --- | --- |
| Work: NewsFeed - News App | Wegodev Challange | Wegodev Challenge |
| Certificate: MikroTik Certified IPv6 Engineer (MTCIPv6E) | 2009\|Pv6E2674 | 2009IPv6E2674 |

### Period label capitalised (1)

| Record | Before | After |
| --- | --- | --- |
| Experience: DirectMail 2.0 | 2024 - present | 2024 - Present |

### Credential fields unified (1)

| Record | Before | After |
| --- | --- | --- |
| Certificate: Alibaba Cloud Professional Cloud Computing Certification | `credential` | `credentialId` |

### Empty credential IDs dropped (6)

| Record | Before | After |
| --- | --- | --- |
| Certificate: Oracle Database Design Learner | "" | (none) |
| Certificate: CCNA Routing and Switching: Routing and Switching Essentials | "" | (none) |
| Certificate: Cisco Netacad Network Essentials | "" | (none) |
| Certificate: Belajar Dasar-Dasar Azure Cloud | "" | (none) |
| Certificate: Certificate of Participant - Google Code-In 2018 | "" | (none) |
| Certificate: Cisco Netacad IT-Essentials | "" | (none) |

### Brand names spelled as the vendor writes them (3)

| Record | Before | After |
| --- | --- | --- |
| Certificate: Mikrotik Certified Wireless Engineer (MTCWE) | Mikrotik Certified Wireless Engineer (MTCWE) | MikroTik Certified Wireless Engineer (MTCWE) |
| Certificate: Mikrotik Certified Routing Engineer (MTCRE) | Mikrotik Certified Routing Engineer (MTCRE) | MikroTik Certified Routing Engineer (MTCRE) |
| Certificate: Mikrotik Certified Network Associate (MTCNA) | Mikrotik Certified Network Associate (MTCNA) | MikroTik Certified Network Associate (MTCNA) |

### Whitespace trimmed or collapsed (3)

| Record | Before | After |
| --- | --- | --- |
| Post: membuat-drone-from-scratch |  Engineering | Engineering |
| Post: membuat-drone-from-scratch |  Drone | Drone |
| Post: membuat-drone-from-scratch |  Development | Development |

## Notes

- **Experience: Creatype Studio**: Current role: the end date is left empty.
- **Experience: Lazuardy**: Start/end month taken from the role description (start Oct 2024); the period label is unchanged.
- **Experience: Unit Pengelola dan Pelayanan Teknologi Informasi (UP2TI) FSM Universitas Diponegoro**: Start/end month taken from the role description (start Feb 2024); the period label is unchanged.
- **Experience: DirectMail 2.0**: Current role: the end date is left empty.
- **Experience: KodingWorks**: Start/end month taken from the role description (start Dec 2019, end Oct 2023); the period label is unchanged.
- **Certificates**: Credential ID 2312INE2074 is used by 2 certificates (Pengenalan ke Logika Pemrograman (Programming Logic 101); MikroTik Certified Internetworking Engineer (MTCINE)). Left as is: check which one is wrong.

## Posts: MDX that did not convert

Nothing was left unconverted. These MDX details were rewritten on the way:

- `{/* ... */}` comments (commented-out images) were dropped.
- `<br/>` became a line break, and the extra paragraphs inside a numbered item became two line
  breaks inside the item (Lexical list items hold inline content only). The site shows them as
  separate paragraphs again.
- `\(` and `\)` lost their backslashes, as MDX renders them.
- Line breaks inside a paragraph became a space, as HTML shows them.

## Images that could not be imported

None.
