# OWEOC Academy

The **oxford-ui** frontend for **Oxford Women Empowerment Online & Offline Center (OWEOC)**, Kerala.

The website covers course discovery, demo requests, enrollment applications, enquiries, student reviews, news, events, and the institution gallery. All academy pages share the blue OWEOC design, responsive layouts, and restrained animations suited to an educational institution.

## Technology

- React 18 with Vite and TypeScript/JSX.
- React Router 6 for client-side navigation.
- GSAP for entrance animations and Lenis for gentle wheel scrolling.
- Manrope typography, inline SVG icons, and CSS.
- React Helmet Async for page titles, descriptions, and canonical URLs.

The backend is a separate service. This repository contains the frontend.

## Getting started

Install Node.js and npm. The repository does not currently pin a Node.js version; the documented tests require a Node.js version with the built-in `node:test` runner.

From the project directory:

```powershell
npm ci
npm run dev
```

Open the URL printed by Vite and visit `/`. If you intentionally change dependencies, use `npm install` and commit the updated `package-lock.json`.

### Environment configuration

The application works with its default public API and WhatsApp configuration. To override them:

```powershell
Copy-Item .env.example .env
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_APP_API_BASE_URL` | Public API base URL | `https://api.oxfordstudycenter.com/api` |
| `VITE_APP_API_BASE_URL_AWS` | Higher-priority API override | Unset |
| `VITE_APP_WHATSAPP_NUMBER` | International WhatsApp number | `919447260668` |
| `VITE_APP_STORE_ID` | Optional store identifier retained for compatibility | Empty |

API URL precedence is `VITE_APP_API_BASE_URL_AWS`, then `VITE_APP_API_BASE_URL`, then the built-in default. Trailing slashes are removed before endpoint paths are appended.

Vite reads environment variables when the server starts or the app is built. Restart the dev server after changing `.env`; rebuild and redeploy to change production values. These variables are public browser configuration, so they must not contain secrets.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript checks and create the production bundle |
| `npm run preview` | Preview the production bundle locally |
| `npm test` | Run data-normalization tests with Node.js |
| `npm run test:browser` | Run academy layout, accessibility, form, and navigation checks |
| `npm run test:motion` | Run animation and smooth-scrolling checks |

Browser tests require the optional tooling described in [Browser verification](#browser-verification). Most page components are JSX, so the build's TypeScript check does not replace browser verification.

## Project structure

```text
App.tsx                         Routes, application wrapper, motion, WhatsApp
main.tsx                        React root, BrowserRouter, HelmetProvider
assets/logo.png                 Current OWEOC logo
components/
  landing/
    LandingUI.jsx               Branding, navigation, icons, media, footer, modal wrapper
    LandingStories.jsx          Curated Google reviews with API fallback and pagination
  site/
    PageFrame.jsx               Shared layout, breadcrumbs, content states, pagination
    CourseTile.jsx              Shared course card
    CollectionPage.jsx          News/blog and events/gallery listings
    ContentDetail.jsx          Article, event, and gallery details
    LegalPage.jsx              Policy documents and unavailable-content states
  ApplyForDemoPopup.jsx          Demo request form
  EnrollmentPopup.jsx            Enrollment form
  ScrollToTop.jsx                Route scroll reset and heading focus
  WhatsAppFloat.jsx              Floating WhatsApp link
config/endpoints.ts             API endpoint definitions
context/AcademyContext.tsx       Shared lists, institution data, resource errors
hooks/
  useAcademyResource.js         Detail/category fetching, cancellation, retries
  useSiteMotion.js              GSAP lifecycle and viewport entrances
pages/                          Individual academy route components
styles/
  academy-landing.css           Shared visual primitives and landing sections
  academy-site.css              Inner-page layouts and site interactions
  academy/enrollment-modal.css  Application-form styles
utils/
  academyBrand.mjs              School presentation and date formatting
  academyUtils.ts               Shared contact and image utilities
  countryCodes.mjs              Country calling codes
  landingData.mjs               API data normalization and safe image URLs
  scroll.js                    Shared section scrolling and route reset helpers
tests/                          Data, browser, and motion checks
public/_redirects               SPA fallback rule for compatible hosting
```

Legacy components and styles remain in the workspace. The active application loads the redesigned landing/site styles and the retained modal stylesheet.

## Branding and contact details

### Logo

The shared header, footer, and browser icon use `assets/logo.png`.

The current PNG contains generous white margins. The `.ow-brand-mark` rules in `styles/academy-landing.css` frame the complete wordmark without changing the source artwork. If a replacement logo has different margins or proportions, update that framing and the image dimensions in `components/landing/LandingUI.jsx`.

### Colours and typography

| Token | Colour |
| --- | --- |
| Primary blue | `#0752AC` |
| Sky blue | `#52B7F7` |
| Deep navy | `#10243B` |
| Light blue background | `#F2F8FF` |
| White | `#FFFFFF` |
| Neutral text | `#526174` |

Manrope loads through Google Fonts, with local font fallbacks. Shared colour tokens and responsive component rules live in the two active site stylesheets.

### WhatsApp and other contacts

The floating WhatsApp button opens `https://wa.me/919447260668` for **+91 9447260668**. It appears across the site and sits above the mobile enquiry bar. Set `VITE_APP_WHATSAPP_NUMBER` to change its destination.

Institution phone, email, branding information, and social-link data are currently supplied by `context/AcademyContext.tsx`. Update those values when the client supplies confirmed changes. Generic social-network homepages are excluded from the footer.

## Data and submissions

`config/endpoints.ts` is the single location for API endpoint builders.

`AcademyContext` loads shared course categories, courses, banners, gallery items, events, instructors, news, and blog posts. It validates responses, cancels obsolete requests, and reports failures by resource. A failed news request does not discard successful course or gallery responses.

`useAcademyResource` handles detail and category requests, including retries, cancellation, a 20-second timeout, and missing records. `landingData.mjs` normalizes actual API fields while preserving the identifiers used in detail URLs.

| Action | Endpoint | Payload |
| --- | --- | --- |
| Demo request | `POST /demo` | `fullName`, `email`, `phoneNumber`, `course` |
| Enrollment | `POST /enroll` | `fullName`, `email`, `phoneNumber`, `course` |
| Contact/review | `POST /contact-management/submit` | `first_name`, `last_name`, `email`, `telephone`, `submission_type`, `subject`, `description`, optional `rating` |

- Demo and enrollment forms use required fields and native country-code selectors.
- Enrollment is available even when a course has no price.
- Contact messages require at least 10 characters.
- Ratings are included only for reviews. The UI's `rating` message type is submitted as `review` for backend compatibility.
- Optional contact telephone handling retains the minimum-digit check and length limit.
- Successful contact submissions remain visible until the user chooses to send another message.
- The verification page links to `https://verify.oxfordstudycenter.com` in a new tab.
- Published document formatting uses a small HTML allowlist instead of direct HTML injection.

## Routes

| Route | Page |
| --- | --- |
| `/` | Landing page |
| `/courses` | Searchable, paginated catalogue |
| `/courses/category/:categoryName` | Category catalogue |
| `/course/:courseId` | Programme details and enrollment |
| `/about` | Institution and schools |
| `/contact` | Contact/enquiry form |
| `/contact?type=review` | Review form |
| `/verification` | Verification portal access |
| `/news` | News listing |
| `/news?tab=blog` | Blog listing |
| `/blog` | Redirect to blog listing |
| `/news/:id` | News detail |
| `/blog/:id` | Blog detail |
| `/events-gallery` | Events listing |
| `/events-gallery?tab=gallery` | Gallery |
| `/event/:id` | Event detail |
| `/gallery/:id` | Gallery detail |
| `/privacy-and-policy` | Privacy document |
| `/terms-service` | Terms document |
| `/trust-safety` | Trust and safety document |
| Unknown paths | Branded page-not-found view |

The main navigation contains Home, Contact, About, Courses, and Gallery. Legacy `/academy` and `/academy/*` URLs redirect to their corresponding root routes, retaining query parameters and hash fragments. `public/_redirects` includes permanent redirects for compatible hosts; React supplies a client-side fallback.

The catalogue also supports a `q` search parameter. Category names and record identifiers must retain their backend values when building links.

## Motion and scrolling

GSAP provides short hero and section entrances, with a small stagger for cards entering the viewport. The shared `useSiteMotion` hook handles asynchronously loaded content and reverts animations when the route changes.

- Entrances run once per element within the page's motion scope.
- Section links, category navigation, and pagination use the shared smooth-scroll controller with a native fallback.
- New routes start at the top, or their requested fragment, and move focus to the page heading.
- Keyboard focus immediately completes an entrance affecting the focused control.
- Reduced-motion preferences disable entrances and smooth scrolling, including changes made while the page is open.
- Hover effects remain subtle, with no parallax or continuous decorative motion. Touch and keyboard scrolling remain native.

For a new section, add `data-reveal` to its container. Prefer one animated container over nested entrance effects, and keep form fields stable while users interact with them. Scroll helpers are in `utils/scroll.js`; animation targets and timing are in `hooks/useSiteMotion.js`.

## Verification

### Data and build checks

```powershell
npm test
npm run build
```

Data tests cover course metadata, category links, gallery image formats, authentic review values, and image/social URL handling.

### Browser verification

Playwright and axe-core are optional test tools, not application dependencies. Install them locally without changing the dependency manifest or lockfile:

```powershell
npm install --no-save --package-lock=false playwright axe-core
```

Use an installed Chrome browser:

```powershell
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:AXE_PATH = (Resolve-Path .\node_modules\axe-core\axe.min.js).Path
```

Alternatively, install Playwright's Chromium browser with `npx playwright install chromium` and leave `CHROME_PATH` unset.

Start `npm run dev` in another terminal, then run:

```powershell
npm run test:browser
npm run test:motion
npm run test:routing
node tests/landing.browser.cjs
```

| Test variable | Purpose |
| --- | --- |
| `PLAYWRIGHT_MODULE` | Optional path to Playwright when installed outside this project |
| `CHROME_PATH` | Optional path to an installed browser executable |
| `AXE_PATH` | Path to `axe-core/axe.min.js`; enables automated accessibility scans |
| `LANDING_URL` | Base URL under test; defaults to `http://127.0.0.1:5173` |

If Vite uses a different port, set `LANDING_URL` accordingly.

The academy suite covers 20 page states at **360, 390, 768, 1024, and 1440px**, plus catalogue search/filter/pagination, direct detail routes, gallery controls, enrollment, contact validation, review payloads, and empty/error/retry states.

The landing suite covers demo requests, testimonial pagination, course filtering, navigation, and focus restoration. The motion suite checks enabled animations, wheel easing, section navigation, dialog scroll locks, keyboard focus, live reduced-motion changes, and route cleanup on mobile and desktop.

All suites intercept production API requests. Test content and submitted forms stay inside the test browser. Screenshots and reports are written under the ignored `.tmp/` directory. These checks do not replace final verification against the live backend.

To verify the production bundle, run `npm run build`, start `npm run preview`, and set `LANDING_URL` to the preview URL before running browser checks.

## Deployment

1. Run the data tests and production build.
2. Deploy the generated `dist/` directory to the hosting provider.
3. Configure an SPA fallback so direct routes resolve to `index.html`. The existing `public/_redirects` lists the legacy `/academy` redirects before the `/* /index.html 200` SPA fallback for compatible hosts.
4. Ensure the API allows requests from the deployed frontend origin.
5. Check a direct course URL, refresh the page, and verify contact, demo, and enrollment flows with the live backend.

Production preview is a local verification server, not a deployment service. Any production environment-variable change requires a new build.

## Header enquiry dialog

The header's Enquire Now button opens `components/contact/EnquiryModal.jsx` without navigating. On small screens the same action is available inside the navigation menu. The dialog contains the shared `ContactForm.jsx` and the institution phone number; the full contact page remains available at `/contact`.

The form retains the existing API payload, validation, minimum three-second sending state, success/error toasts and retry behavior. Each instance uses unique field IDs so the page and dialog can coexist. The portalled dialog traps keyboard focus, restores the trigger on close, closes with Escape/backdrop click, locks background scrolling and scrolls its own contents on smaller screens. It is loaded on demand.

Run `npm run test:enquiry` and `npm run test:contact` with the same browser environment variables as the other browser checks. Requests are intercepted in these suites.

## Smooth scrolling

`hooks/useSmoothScrolling.js` adds Lenis wheel easing across the academy routes. Wheel distance is set to 72% of the device input with a 1.15-second cubic ease-out. Touch, keyboard, form controls and nested reading panels retain native scrolling. Anchor links and catalogue pagination use `utils/scroll.js` and respect each section's sticky-header clearance.

The controller stops during enquiry/enrollment dialogs, clears momentum on navigation, and is destroyed when reduced motion is requested. Its requestAnimationFrame loop, observers and listeners are cleaned up on unmount. CSS native smooth scrolling is disabled while Lenis is active to avoid competing animations.

## Search metadata and indexing

- Shared metadata lives in `components/site/SiteSeo.jsx` and `utils/seo.mjs`.
- Home/about copy describes OWEOC as a fashion design and women empowerment institution in Wandoor, Kerala. Course/category titles use real programme names; no rankings, awards or ratings are invented.
- Each route has a title, description, canonical URL, Open Graph and Twitter metadata. Search queries, review submission views, missing detail records and 404 views use `noindex, follow`.
- EducationalOrganization/WebSite/WebPage JSON-LD identifies the institution; course pages add Course JSON-LD from API data. This does not guarantee a rich result.
- `public/oweoc-logo.png` is the stable social-preview asset copied from the supplied `assets/logo.png`; update both when replacing the logo.
- `public/favicon.svg` frames the original logo emblem inside a circular white badge with transparent corners. Its embedded artwork comes from `assets/logo.png`; regenerate it if the logo changes.
- `public/robots.txt` points to `public/sitemap.xml`, which includes the main public pages and editorial/gallery tabs. Extend the sitemap with real course/category/article URLs through a backend/build integration when available; new content remains linked through the catalogue and collections.
- Deploy robots/sitemap/logo as real files ahead of the SPA fallback. Return an HTTP 404 for unknown routes at the hosting layer where supported; client-side noindex is also supplied.
- The app remains a client-rendered SPA. Initial HTML contains the institution homepage metadata; page-specific metadata requires JavaScript. For reliable per-course social previews and faster crawler discovery, add prerendering or server rendering in a separate infrastructure phase.
- After deployment, verify ownership in Google Search Console, submit `https://oxfordstudycenter.com/sitemap.xml`, inspect important URLs, and validate JSON-LD with Google's Rich Results Test. Search Console credentials and deployment are not configured by this change.
- Run `node --test tests/seo.test.mjs` for metadata helper checks and `node tests/seo.browser.cjs` with the same browser environment variables as other suites for head/route checks.

## Landing-page statistics

The four counters below the hero are configured in `config/academyStats.mjs`: students enrolled, students placed, teachers, and years of experience. The current numbers (1,500 / 850 / 25 / 12) are **dummy design-preview figures**, explicitly labelled on the page. Replace all four with verified totals and set `STATS_ARE_PLACEHOLDERS` to `false` before publishing institution claims. `components/landing/AcademyStats.jsx` counts up once on viewport entry and shows final values immediately for reduced-motion users.

## Google reviews

The review section displays five Google review transcripts supplied by the institution on 2026-11-09. They are stored in `config/googleReviews.mjs` with the original reviewer names and wording. Star ratings were not included in the supplied text, so `rating` is `null` and stars are hidden. Reviewer profile counts are not treated as ratings, and relative dates are omitted to prevent them becoming stale.

Give a Review and Read on Google open the supplied Oxford Wandoor listing. The cards show three reviews at a time with pagination; each card shows a short excerpt without internal scrolling, with a Google link for the full review. This is a manually curated selection, not a live Google review sync or an overall rating. If the configured selection is removed, the existing community-review API is used as a fallback.

## Content still required

Courses, images, and instructor profiles remain API-driven. The testimonial section uses the institution-supplied Google review transcripts described above. Decorative fashion illustrations appear when institution photographs are unavailable; the site does not invent testimonials, statistics, affiliations, partnerships, or news.

Before final client acceptance:

- Review live institution photography, image crops, course details, and contact information.
- Supply approved privacy, terms, and trust/safety documents through a confirmed content source. The current adapter exposes an empty `content_documents` list.
- Replace the temporary Instagram/YouTube homepage URLs in `config/footerSocials.mjs` with verified institution account URLs. The footer shows labelled icons for both; real social links from the data source take precedence.
- Verify form responses and application handling with the production backend.
