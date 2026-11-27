# File ownership

F = built in the foundation and frozen. After the freeze, changes go through the listed owner.

## Member 1: Museum Experience

| Path                                                                             | Notes                                                        |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `app/(public)/page.jsx`                                                          | Replaces the foundation placeholder                          |
| `app/(public)/explore/*`                                                         | Page and loading                                             |
| `app/not-found.jsx`, `app/error.jsx`                                             | Global states                                                |
| `features/landing/*`, `features/explorer/*`                                      | Hero, featured, galleries, search, filters, grid, quick-view |
| `components/layout/Navbar.jsx`, `components/layout/Footer.jsx`                   | F                                                            |
| `components/artifact/ArtifactCard.jsx`                                           | F                                                            |
| `components/ui/{Button,SectionHeading,GlassPanel,Modal,Skeleton,EmptyState}.jsx` | F                                                            |
| `app/globals.css`                                                                | F                                                            |
| `public/images/hero/*`                                                           |                                                              |

## Member 2: Artifact Management

| Path                                                                                      | Notes                                                       |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `app/(public)/artifacts/[id]/*`                                                           | Detail page, loading, not-found, metadata, ISR              |
| `app/admin/(dashboard)/{layout,page}.jsx`, `app/admin/(dashboard)/artifacts/*`            | Admin shell, table, new, edit                               |
| `features/artifacts/*`, `features/admin/*`                                                | Detail sections, forms, create/update/delete Server Actions |
| `lib/artifacts.js`, `lib/artifact-schema.js`, `lib/artifact-query.js`, `lib/galleries.js` | F                                                           |
| `types/artifact.js`                                                                       | F                                                           |
| `data/artifacts.json`, `public/images/artifacts/*`                                        | F seed                                                      |

## Member 3: AR Experience

| Path                                | Notes                                                           |
| ----------------------------------- | --------------------------------------------------------------- |
| `app/(public)/ar/*`                 | Page and loading                                                |
| `app/admin/(dashboard)/qr/page.jsx` | Printable QR sheet, calls `requireAdminPage()`                  |
| `features/ar/*`                     | Camera, scanner, overlay, manual picker, fallbacks, optional 3D |
| `public/models/*`                   | Optional `.glb` files                                           |

## Member 4: Interactive Learning, API and Auth

| Path                                                            | Notes                                                                            |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `app/(public)/{favorites,quiz,feedback}/*`                      | Pages                                                                            |
| `app/admin/login/page.jsx`, `features/auth/*`                   | Login form, login and logout actions                                             |
| `app/api/artifacts/route.js`, `app/api/artifacts/[id]/route.js` | Artifact Route Handlers (GET public; POST, PUT, DELETE call `requireAdminApi()`) |
| `app/api/{quiz,feedback}/route.js`                              | Quiz and feedback handlers                                                       |
| `features/{favorites,quiz,feedback}/*`                          | Components, actions, schemas                                                     |
| `lib/auth.js`, `lib/session-token.js`                           | F                                                                                |
| `lib/quiz.js`, `data/quiz.json`, `data/feedback.json`           |                                                                                  |
| `context/*`, `components/ui/Toast.jsx`                          | F                                                                                |
| `types/action.js`                                               | F                                                                                |

## Frozen foundation (changes need two approvals)

`package.json`, `jsconfig.json`, `next.config.mjs`, `eslint.config.mjs`, `app/layout.jsx`, `lib/navigation.js`, `lib/utils.js`, `hooks/*`, `.env.example`.

## Integration order

M4, then M2, then M1, then M3.

1. M4 merges: `FavoriteButton`, artifact API, login and logout.
2. M2 merges: detail page uses `FavoriteButton`; admin actions call `guardAdminAction()`.
3. M1 merges: explorer passes `<FavoriteButton />` into `ArtifactCard` through `actionSlot`.
4. M3 merges: AR panel links to detail pages; QR sheet sits behind admin login.
