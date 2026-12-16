# Mesh Lab

An English-language community project collection for Seeed Mesh hardware. The website uses static HTML, CSS, and JavaScript with no frontend build or application server. GitHub Actions handles reviewed catalog updates; optional approval emails use a configured mail provider.

**Website:** https://seeed-projects.github.io/seeed-meshtastic-projects/

**Development fork:** https://github.com/Yvesgoat/seeed-meshtastic-projects

Project and social submissions are opened in `Seeed-Projects/seeed-meshtastic-projects`. Earlier discussions remain in the original `hack-embed/seeed-meshtastic-projects` repository; their issue numbers are not reused here.

## Run locally

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

Open http://127.0.0.1:8765/. Home, Projects, Community Activities, and Contact Us are sections of one page. The “What will you build next?” callout below the Project Hub cards expands the inline submission form and starts collapsed. Click the callout again to collapse it while preserving the draft. The Submit a Project navigation link and the Project Hub contribution button expand and scroll to this same form. Existing `#projects` links and `?project=ID#projects` project links remain valid, and `#submit` links expand the form. Learn More links directly to Seeed’s Mesh product page.

Social Media Links is a separate optional field directly below Resources & Links. It accepts public posts and demo videos for any project, whether or not an activity is selected. Approved links appear on the project's card; the separate L2 marketing export still includes only L2 activity submissions.

## Checks

```sh
npm ci
npm run validate
npm test
npx playwright test
```

The tests cover catalog approval, taxonomy and repository import, search matching, photo captions, private contact encryption and email retry behavior. The browser suite covers combined filters, empty states, sorting, persistence, submission deep links, collapsible forms, form validation, private email exclusion, unsafe text rendering, fetch retry, and desktop/mobile layouts. On macOS it uses installed Chrome. Elsewhere, install Playwright Chromium and omit `executablePath` in `playwright.config.js`.

## Submission and AE approval

1. A maker fills the website form and continues to GitHub, or signs into GitHub and fills the native Issue Form. GitHub sign-in is required to create the issue. The website itself does not authenticate users or collect GitHub credentials.
2. The form prepares a **public issue** for the maker to create on GitHub. Long submissions use a copy-and-paste fallback when they exceed a safe URL length. A cover can be a public HTTPS image or a locally selected photo with an optional one-sentence description. The local preview supports PNG, JPG, WebP, and GIF up to 10 MB / 40 megapixels. The maker uploads the selected photo in GitHub’s final step, using the copy-photo helper or GitHub’s attachment control; selecting it on this static site alone does not upload it. Unreplaced attachment placeholders fail approval validation.
3. AE checks the content, author attribution, hardware, image permission, setup instructions, and links. Reviewers must have repository write/maintain/admin permission. Optionally set the repository Actions variable `AE_REVIEWERS` to a comma-separated list of authorized GitHub logins; when set, only those maintainers can approve.
4. AE adds the `ae-approved` label. `Review and update project catalog` parses and validates the issue, writes `docs/data/projects.json`, and commits the result to `main`.
5. `Deploy Mesh Lab` runs when the catalog workflow succeeds and publishes the current `main` version. A failed review/validation run does not deploy. Editing an approved issue does **not** republish it automatically; AE must remove and re-add `ae-approved` after reviewing the changes.
6. Approved L2 activity social links are collected in `docs/data/activity-social-links.json` for marketing. When email service settings are enabled, the separate notification job sends an approval email to the project’s encrypted contact. L2 emails also link to the social reward submission form. Provider failures are reported without blocking deployment of the reviewed catalog.

Create the repository labels `ae-approved` and `project-discussion` before use. Branch rules must allow the GitHub Actions bot to commit catalog updates. Do not give ordinary submitters write access just to use the form.

The shared project form has a Clear form button. Clearing an L2 submission restores its preselected L2 hardware and activity. Public GitHub repository import reads repository metadata and the README to suggest title, maker, description, cover, hardware, category, setup steps, and links, keeping fields that the maker has already filled. Import uses public GitHub endpoints and never asks for a token or GitHub password.

### Email privacy and setup

Email is required in both the website's project submission forms and the social reward form, for submission follow-up and prize delivery if the maker qualifies. Both forms explicitly state that the email address will not be made public. With approval email configured, the browser encrypts the address using the public key in `docs/notification-config.js`. Only ciphertext goes into the public issue. Actions decrypts it using a private key secret and sends through Resend; the address never enters the catalog or browser storage. Successful deliveries are recorded without recipient data so reruns do not send duplicate approval emails.

**Email delivery is disabled until the team configures it.** Required settings are a verified Resend sender, `RESEND_API_KEY` and `APPROVAL_EMAIL_PRIVATE_KEY` Actions secrets, `APPROVAL_EMAIL_FROM` and `MESH_LAB_SITE_URL` variables, and the matching public key with `enabled: true`. Until then, users must complete the private `mailto:sensecap@seeed.cc` handoff after creating their GitHub issue. Filling in the form alone does not send the address to the team, and the website cannot verify that the private message was sent. The native GitHub Issue Form also instructs users to send their required email privately, without a public email field. Reviewers must confirm receipt through the team's private channel before reward follow-up; automatic approval emails cannot reach a contact that exists only in that manual message. See [APPROVAL_EMAIL_SETUP.md](APPROVAL_EMAIL_SETUP.md) for activation, retries, failure reconciliation, and safe local access to encrypted social reward contacts.

## Search and project filters

`docs/search.js` searches the reviewed records in `docs/data/projects.json`. Its index includes `title`, `description`, `author`, `categories`, `devices`, `products`, and `tags`. Every whitespace-separated query word must match that combined metadata; matching ignores letter case, spaces, underscores, and common hyphens. For example, `X1 LoRa` requires both terms, and `weather_station` can match `weather-station`.

Search does **not** fetch live pages, crawl resource links, search comments, or read GitHub issue labels. The curated projects’ tags are maintained in the catalog; newly approved submissions receive the `Community build` tag. Repository topics can help the import rules suggest hardware/categories, but they are not automatically added as searchable project tags. Edit and review catalog metadata to change search coverage. Resource labels and social URLs are displayed on cards and detail views but are not part of the search index.

The product filter and submission form include SenseCAP MeshTracker X1. IOT replaces Integration/Integrations in the project taxonomy. Older issue values and category query links are mapped to IOT so existing submissions and links continue to work.

## Likes, comments, and shares

- The card's Like button works directly in the project grid without opening the detail dialog, and stays in sync with the detail Like button. It toggles a heart stored in the current browser (`meshlab-likes`). It is not an authenticated global vote. The UI explicitly explains the scope.
- Public hearts and comment counts come from a linked GitHub issue. The display combines public GitHub hearts with the current browser's heart; a user who also reacts on GitHub can contribute to both. Most Liked sorts by this displayed total.
- An approved community submission automatically uses its submission issue for comments and public GitHub heart reactions.
- For imported projects without an issue, Comments opens a prefilled GitHub discussion issue containing `<!-- mesh-lab-project: PROJECT_ID -->`. A maintainer links it by adding `project-discussion`. Reuse the linked issue for subsequent discussion. No public discussions or comments were fabricated during catalog import.
- GitHub counts refresh on comments, supported label events, manual dispatch, and the hourly workflow schedule. They are snapshots, not live totals. The first linked discussion per project is canonical; avoid labeling duplicates.
- Share opens the system share sheet or copies the project URL. Its count reflects successful shares/copies in this browser only. Canceled/failed shares are not counted.
- Cross-device authenticated likes, inline comment submission, and global share counts still require a backend or third-party service. Comments are written on GitHub; the static site shows reviewed snapshots.

## Content maintenance

`docs/config.js` defines the categories, product filter groups, activity IDs, and repository URL. Keep the GitHub issue form taxonomy in `.github/ISSUE_TEMPLATE/project.yml` synchronized; a test enforces this. L1 and L1 E-ink share a product filter group; `devices` preserves specific hardware details.

`docs/data/projects.json` stores:

| Field | Purpose |
| --- | --- |
| `id`, `title`, `description`, `author` | Stable project identity and English copy |
| `categories`, `products` | Multi-select filters from the configured taxonomy |
| `devices`, `tags` | Actual hardware details and search terms |
| `image`, `imageAlt`, `url`, `source` | HTTPS cover image, optional cover description used as alternative text, primary project, optional source |
| `addedAt` | Date added to this collection, not an invented original publication date |
| `setup`, `resources` | Setup steps and labeled resource URLs |
| `activity` | Optional configured activity ID, otherwise `null` |
| `issueNumber`, `socialLinks` | Optional approved submission and public social links |

The 21 curated entries include all 10 enclosure projects from the supplied Wio Tracker L1 Wiki, EasySkyMesh, MeshCore Open image transmission, the three existing AI projects, RemoteTerm, T1000-E companion relaying, Trail Mate for L2 Pro, ZephCore, WADAMESH, and Cairn. MeshCore Open includes L1, T1000-E, X1, and L2 tutorials. ZephCore is limited to published L1, T1000-E, and supported XIAO builds; unverified X1 hardware, P1, and L2 are not listed. Trail Mate uses an upstream interface preview with its simulated-data origin described in the image text, and ZephCore uses the credited upstream logo. Cairn lists the hardware-tested L2 Pro and L1 Pro builds and uses the author's L2 device image, stored unchanged at `docs/assets/projects/cairn-device.jpg` from `https://www.cvhvisuals.com/assets/img/cairn/cairn-device-1200.jpg` because the original host rejects cross-site image requests. Credit remains with CVH Visuals. WADAMESH explicitly marks the L2 port as pre-release and under hardware validation; its official cover is a T-Deck screenshot, identified in the image description. Its supplied YouTube link retains the 28:01 start time. Curated entries are not automatically enrolled in the L2 rewards activity. Summaries retain source attribution. Catalog dates denote this collection's import date. Images load from their credited public sources or documented local copies, with a fallback if unavailable.

## L2 activity

`docs/l2.html` is the dedicated dark activity page. Home, Project Hub, and Community Activities link to it. It includes build/share rewards, platform milestones, three participation steps, build ideas, documentation, FAQ, and a decorative network across the entire page. Smaller floating L2 devices fill the hero background with multiple demo screens. The hub uses a pale green grid, varied section gradients, and a full-background L2 campaign banner. Motion respects reduced-motion preferences and pauses while the tab or relevant decoration is hidden.

The activity’s Submit a Project buttons—including the participation step—open the shared form from `docs/partials/project-form.html`, initialized by `docs/project-form.js`. Wio Tracker L2 Pro and its activity are preselected.

The What Will You Build? examples and the community preview images are fixed by project ID in `L2_SHOWCASE` in `docs/l2-config.js`. Firmware features CAIRN. To change an example or the preview order, edit this configuration explicitly; adding or sorting catalog projects never changes the selections. Each example still uses its published title and cover and links to its Project Hub details. Unassigned categories, or selections missing a valid cover or matching L2 category, retain the submission invitation without substituting another project. The social reward form independently lists newly approved L2 activity submissions.

Submit Your Link opens a separate social reward form, also available through `l2.html#submit-social`. Makers select a previously approved L2 project from the published catalog, choose a platform, add a direct post/video link, and provide a required private contact email. The form no longer asks for current upvotes/views or repeats the platform threshold beneath the selection. Empty or unavailable project lists show an explanation and a submission or retry action. The form checks the selected project and supported post URL format; AE still verifies the maker’s GitHub account, actual approval, organic metrics, and reward eligibility. Social review issues must not receive the project catalog’s `ae-approved` label.

Build Reward is a **Seeed Discount Coupon: $20 off orders of $100+**. Shipping does not count toward the minimum or receive the discount. Eligible purchases are in the Seeed Mesh product line, excluding XIAO development kits. A working project with an approved submission qualifies.

Share Reward is a **Seeed Merchandise Pack** for an approved project whose social post reaches an eligible platform’s milestone. Social sharing is optional. Each project may earn one coupon and one merchandise pack; reaching milestones on multiple platforms does not earn extra packs for the same project. Merchandise may include pins, Velcro patches, and mugs, with contents depending on availability. The site prepares submissions; AE handles review and reward fulfillment.

Social milestones are 200 Reddit upvotes, 100 Facebook likes (excluding other reactions), 100 X likes, or 1,000 organic YouTube views on a standard video or Short. Each milestone applies to a single post or video.

The hero links to both Wio Tracker L2 Pro and Wio Tracker L2. Start Building links to Wio Tracker L2. Set the two product links in `purchaseUrls` in `docs/l2-config.js`. The activity Wiki and contact email are configured there. No deadline, coupon expiration, or dispatch time is specified.

The homepage campaign banner uses the supplied Meshtastic, MeshCore, Gomoku, and IMU bubbles device photos, with their original screens preserved and no simulated interface overlays. `docs/hub-motion.js` controls only the photo track and motion preferences. The Community Activities card uses the supplied Meshtastic device photo, `docs/assets/l2-screens/tile/10-meshtastic.webp`. The L2 hero also includes the supplied Gomoku, IMU bubbles, and MeshCore photos. These transparent photos are cropped and resized without changing their screens. Step images live in `docs/assets/l2-steps/`; the screen tiles in `docs/assets/l2-screens/tile/` are resized copies of the provided L2 screenshots. Both pages use the official Seeed Studio browser icon, saved as `docs/assets/seeed-favicon.ico` from `https://www.seeedstudio.com/_pub/images/favicon.ico`. Shared styles are in `docs/base.css`; the hub uses `docs/hub.css` and the activity page `docs/l2.css`.

## GitHub Pages

In Settings → Pages, choose **GitHub Actions** as the source. The `Deploy Mesh Lab` workflow uploads `docs` directly. It runs on changes to `main`, successful catalog workflow runs, and manual dispatch. The `workflow_run` trigger is necessary because commits made by `GITHUB_TOKEN` do not trigger ordinary push workflows. A custom domain is optional.

All original projects, images, and trademarks belong to their creators. This site is an independent index; check the original resources for licenses and complete instructions.
