# Formalint Quality Tracker

## Working Rules

Maintain this record after meaningful verification or a shipped fix, not merely
because a scheduled run occurred. Work from current main and preserve user edits.
Do not grow the page inventory to meet a quota. Do not repeat completed work unless
a regression or a relevant change warrants it.

AdSense has already been applied for. Its current review status is unknown without
fresh panel evidence. Do not submit reviews automatically or promise approval.
Short pages are not automatically low-value content. Canonical consolidation needs
equivalent intent/content; noindex is not an approval shortcut.

## Baseline: 2026-10-27

- Source reviewed: `3bdbe400b51a87828d4525fc22a7265686fdb9c1`; fetch completed,
  local main matched origin/main, and working tree was clean before this record.
- Root inventory: 301 HTML files; audit classifies 298 as self-canonical/indexable
  and 3 as consolidated/noindex. This is source eligibility, not Google's index count.
- Existing audit: `scripts/audit-content-quality.js`. It reports 91 warnings,
  including word-count heuristics. These are review candidates, not Google violations.
- Existing launch checklist is historical, not evidence that deployment, consent,
  accessibility or AdSense checks have passed.
- No current Search Console data or AdSense panel access in this run. Historical
  regex/email/XML screenshots are not current metrics.

## Live Browser Evidence

### 2026-11-11 deployment verification and test blocker

- Fast-forward pull confirmed clean main at `6f6e030`, already current with origin.
- Live shared.js contains the native Enter activation fix and explicit search label
  shipped on November 10. Publication of those source changes is confirmed; this
  is not a fresh production interaction or screenshot test.
- Browser inventory is empty today and creating an in-app tab reports unavailable.
  Yesterday's desktop/mobile evidence remains valid for that tested revision, but
  today's broader Q02/Q03 browser checks are blocked and are not marked complete.
- No public pages or runtime code changed. No new sitemap dates, consolidation,
  forum changes or AdSense submission. Search Console action: none.

### 2026-11-02 verification status

- Fetched origin/main; clean checkout remains at `ccc65fd`. No public-page edits.
- Live HTTP 200 responses confirm the workspace command trigger's accessible name,
  both content-sized header grid rules in styles.css, and the command hidden-state
  CSS fix. This confirms published source markers, not a new visual regression pass.
- Browser testing is blocked in this session: creating an in-app tab reports
  `Browser is not available: iab`, and browser inventory is empty. Q02/Q03 remain
  open; resume desktop/mobile navigation checks when a browser is available.
- Re-ran the content audit: 301 HTML, 298 source-indexable, 3 consolidated/noindex,
  91 heuristic review warnings. These are not Google indexing or policy decisions.
- Current Search Console data and AdSense panel evidence remain unavailable.
  No sitemap, dates, metadata, forum or tool behavior changed. No Search Console
  submission is needed. No runtime regression rerun for this evidence-only entry.

### Historical desktop baseline (2026-10-27)

Observed `https://formalint.com/` and `https://formalint.com/workspace.html`
in the in-app browser at its available desktop viewport (screenshot 1265 x 712).

- Homepage loads the sample JSON editor and result, navigation and consent banner.
- Workspace loads the JSON sample and interactive tree.
- Opened workspace command palette from header, pressed Escape: palette disappeared
  and focus returned to trigger. Reopened and clicked Close command palette: closed.
  The formerly reported stuck modal was not reproduced in this desktop session.
- Workspace header is crowded: command trigger's focused outline intrudes into
  the Local Sandbox status area at this width. Treat responsive layout as open.
- Homepage exposes a very long portal of guide links plus additional library links;
  two sidebar groups use the same Database Operations label. Navigation needs
  task-based review, not further link accumulation.
- Mobile verification is OPEN. The exposed tab capabilities did not include viewport
  resizing; no 390px test was performed. Desktop observations are not mobile proof.
- This was a limited smoke check, not certification of all tools or menu controls.

## Prioritized Open Work

### Verified follow-up through 2026-11-30

- Q05: PHP email guides consolidated in `2d1bf7e`. The old URL redirects
  to the maintained guide and is out of the sitemap. Seven cases ran on
  PHP 8.4.28; the redirect, PHP and SQL content, and sitemap were verified live.
- Q03: The deployed JSON string converter (`2a0017a`) round-tripped Unicode,
  quotes, backslashes and a newline at 1280px and 390px. Broader invalid-input
  and export checks remain open.
- Q04: The duplicate database menu label was distinguished in `42c4a96`.
  Homepage discoverability and mixed pointer/keyboard checks remain open.
- Q07: November Search Console observations are historical, not current CTR.
- Baseline at `26c1716`: 301 HTML files; 297 eligible URLs and 297 unique
  sitemap targets, all present and not marked noindex. Next priority: Q02
  browser coverage and Q03 invalid-input recovery. No Search Console action.

### Q05 pairwise PHP review (2026-11-04)

- Read `email-regex-php-guide.html` and `email-regex-php-validation-guide.html`
  in full on clean, fetched main. Both target PHP email validation with
  `FILTER_VALIDATE_EMAIL`; neither demonstrates a regex implementation despite
  regex wording in the titles/descriptions. The first has a literal-address
  example surrounded by generic incident/checklist text. The second adds POST
  input, logging, import and product-policy advice, but not tested edge cases.
- The second example passes `$_POST['email'] ?? ''` directly to `trim`.
  Null coalescing does not reject an array from an `email[]` form field.
  PHP documents a string parameter for trim:
  https://www.php.net/manual/en/function.trim.php . This is a source-level
  input-type gap; no PHP runtime reproduction was performed here.
- Next content fix: guard with `is_string` before trimming, reject non-string
  input explicitly, and test missing, empty, array, whitespace-padded valid,
  plus-tagged and malformed addresses. Preserve the distinction between syntax,
  product policy and mailbox ownership; do not claim regex proves delivery.
- Candidate consolidation target is `email-regex-php-validation-guide.html`,
  after it becomes a tested standalone reference retaining useful material from
  both pages. No canonical/noindex/redirect decision has been applied: neither
  page is yet a sufficiently improved replacement. No homepage canonical.
- Verification gates remain open: browser inventory is empty; PHP is not found
  through Get-Command. Do not mark the snippet or rendered content as tested.
- No public pages, sitemap dates, forum or consent behavior changed. No fresh
  Search Console or AdSense evidence; no Search Console action required.

| ID | Priority | Scope | Evidence / next action | Completion gate |
| --- | --- | --- | --- | --- |
| Q01 | Done (2026-10-30) | workspace.html header and shared navigation | Repaired grid track sizing and compact workspace trigger. | Desktop/mobile screenshots and command keyboard/focus checks recorded below; broader navigation stays in Q02. |
| Q02 | P1, partial | Homepage/workspace mobile and dialogs | October 28/30 and November 10 desktop/mobile checks and fixes are recorded below. Broader navigation, screen-reader result announcements and mixed pointer/keyboard use remain open. | Preserve tested search, close and focus behavior; complete remaining flows on desktop/mobile when browser access returns. |
| Q03 | P1 | Core tool accuracy | Existing regressions pass; browser exercise of JSON/XML/YAML and large/invalid payloads remains incomplete. | Record expected/actual output, error recovery and copy/export state; add regression only for a demonstrated gap. |
| Q04 | P2 | index.html, tools.html, sidebar | Long portal and duplicate group label observed. Review discoverability and repeated links. | Useful tool entry points remain accessible; no broken links; desktop/mobile inspection of revised navigation. |
| Q05 | P2 | Similar content families | Compare email PHP guides, API error-response guides and XML lint guides by actual content and user task. No consolidation decided today. | Document pairwise overlap and unique value before any canonical/redirect/noindex decision. Preserve distinct useful material. |
| Q06 | P2 | Privacy, consent, forum | Audit actual network behavior before/after consent and match privacy/local-processing claims; preserve emoji. | Browser evidence, consent withdrawal check and forum emoji round trip, with no private payloads sent. |
| Q07 | P2 | Search intent / metadata | Current Search Console export unavailable. Metadata inventory alone cannot establish CTR opportunities. | Use fresh query/page/position data when available; request a 28-day export only when selecting search-driven edits. |

Next priority: remaining Q02 mobile navigation and Q03 tool accuracy. Do not mark a UI fix complete without both
desktop and mobile evidence. If browser testing remains unavailable, retain the
blocker instead of silently passing the visual gate.

### Q02 confirmed defect: command search visibility (2026-10-28)

At live `workspace.html`, open the header command palette and type `minify`.
All six commands remain exposed in the accessibility tree. Read-only DOM inspection
confirms five nonmatching buttons have `hidden: true` but computed `display: flex`.
`assets/css/styles.css` sets display:flex on `.workspace-command-palette [data-command]`
without a matching hidden-state rule; the input listener in `assets/js/workspace.js`
does set the hidden property correctly. This is a confirmed filtering defect, not
a repeat of the previously resolved dialog-close issue.

Next fix: narrowly restore display:none for hidden command buttons, then test
matching, no matches, clearing the query, closing/reopening and keyboard access.
Do not mark Q02 complete based on this diagnosis alone.

Browser viewport control is available at the browser capability level (not the
tab level). On this run it successfully set 390 x 844, verified via DOM dimensions.
However, both screenshot APIs failed, including after resetting the viewport;
the final capture reported a Page.captureScreenshot timeout. Mobile functional
inspection is now possible, but the visual gate remains BLOCKED. The temporary
viewport override was reset. No CSS fix has been shipped without visual validation.

## Verification Log

### 2026-11-10: Q02 shared palette activation and keyboard repair

- Latest origin/main was fetched before work; no user changes were present.
- Live homepage reproduced: header command button did not open the shared palette.
  Rail opener worked, but Enter on Close navigated to workspace.html instead of
  dismissing the dialog. The document keydown handler intercepted native activation.
- Shared openers now use document click delegation and explicit accessible names.
  Search has an explicit label. Enter/arrow result handling is scoped to search;
  buttons and links retain native activation. Tab/Shift+Tab wrap within the palette.
- Local browser checks: desktop 1280 x 720 and mobile 390 x 844 screenshots inspected.
  Header opening, Close via Enter without navigation, Escape and opener focus return
  passed. Desktop Tab boundary wrapping passed. Mobile search for XML linter and
  Enter navigation reached xml-linter.html; that page's header and Escape also passed.
  No document-width overflow on the mobile XML page. Viewport override reset.
- All 13 regression test files passed (Python subprocess required sandbox escalation).
  Inventory: 301 HTML / 298 source-indexable / 3 consolidated-noindex. The audit's
  91 heuristic warnings are review prompts, not confirmed policy violations.
- Sitemap: 298 existing non-noindex targets. Local href file targets checked;
  322 JSON-LD blocks parsed. Fragment/external links and structured-data semantic
  correctness are not established by these checks. Only changelog lastmod changed.
- No pages added, no consolidation/noindex decisions, no forum or payload-processing
  changes. Current Search Console access is unavailable; old metrics were not reused.
- Q02 remains partial: screen-reader result announcements, pointer/keyboard mixing,
  and broader navigation coverage need review. Q05 PHP content/input-type issue and
  Q06 privacy/network review remain open. No AdSense approval prediction or submission.
- Search Console action: none. Push and production deployment must be checked separately.

### 2026-10-30: Q01 header collision repaired

- Started from clean main after fetching origin. At live workspace, the status pill
  started at x=811.58 while the command button ended at x=839 (1280px viewport):
  actual overlap, not merely an oversized focus outline.
- Changed both header grids to reserve content-sized brand/action tracks and a
  shrinking middle track. Command labels ellipsize and keyboard badges do not shrink.
- Local workspace status/button gap is 18px at 1280px and 1440px. Homepage shared
  header gap is 18px at 1265px. Desktop screenshots inspected, including focus ring.
- Inspected workspace and homepage screenshots at 390 x 844. Workspace compact
  button now shows K without clipped Ctrl text, with an explicit accessible name.
  Open command palette and Escape/focus return verified on desktop and mobile.
- Q01's observed collision is resolved. Q02 remains partial: full navigation flows
  and shared mobile button naming outside workspace still need review. No blanket
  claim of site-wide accessibility compliance.
- Source guards added to the existing command-visibility test, not used as a
  substitute for the visual checks. Temporary viewport override reset.
- No new pages or consolidation; forum and consent logic unchanged. Only workspace
  and changelog sitemap dates change for actual edits. No Search Console action.
- Current Search Console metrics and AdSense panel remain unavailable; no status assumed.
- All 12 regression test files passed. Audit remains 301 HTML / 298 source-indexable;
  91 heuristic review warnings are not Google violations. Sitemap: 298 existing,
  non-noindex targets. Root HTML scan: no missing local href file targets; 322
  JSON-LD blocks parsed. Fragment/external link checks and JSON-LD semantics are
  not covered by those syntax/file checks.

### 2026-10-28 follow-up: Q02 command filtering fixed locally

- Added scoped `[data-command][hidden] { display: none; }` so the existing
  search listener's hidden state takes precedence over the flex button layout.
- Local browser testing at desktop default (1265 x 712) and 390 x 844: `minify`
  leaves one visible command; nonmatching commands have computed display:none.
  Mobile unmatched query hides all commands; clearing restores six. Escape and
  Close both dismiss the dialog; reopening restores six commands.
- Desktop and mobile screenshots succeeded on this follow-up and were inspected.
  Earlier capture blocker did not recur. Temporary viewport override reset.
- Added a source-level CSS guard, explicitly not a replacement for browser tests.
- Q02 filtering defect is resolved locally; broader navigation/keyboard coverage
  and Q01 header sizing remain open. No claim that every mobile flow is tested.
- No new pages, consolidation, consent or forum changes. Search Console action: none.
- All 12 regression test files passed; changelog lastmod updated only for its real
  content change. Workspace markup and other sitemap dates remain untouched.

### 2026-10-28: confirmed command-filter defect; visual verification blocked

- Fetched origin; working tree was clean on main before the documentation update.
- Inspected current CSS and workspace search listener, reproduced the live search
  defect at 390 x 844 and confirmed the hidden/computed-style conflict.
- No public URLs improved or changed in this run. Inventory remains the prior
  verified 301 HTML / 298 source-indexable baseline; no page or sitemap edits.
- No runtime changes, so regression suites were not rerun. No claim of visual
  completion, current Search Console performance, AdSense status or deployment.
- Search Console action: none. Resume Q02 filtering fix when screenshot capture
  works, then address Q01 header sizing with desktop and mobile checks.

### 2026-10-27: baseline established, no public-page changes

- All 11 `scripts/test-*.js` files passed, including published JS/Python examples,
  regex behavior, URL/Base64 input errors, SQL error state, XML conversion/state and YAML.
- Content audit ran: 301 HTML, 298 eligible, 3 consolidated/noindex, 91 review warnings.
- Parsed sitemap XML: all 298 targets exist and none has a noindex meta tag.
- Scanned root HTML href file targets: zero missing local targets. This does not
  validate fragments, external services or every dynamically generated menu link.
- Parsed 322 JSON-LD blocks successfully. Syntax validity does not prove visible-content
  consistency or rich-result eligibility; semantic review remains open.
- No sitemap, lastmod, canonical, robots, forum, payload handling or public content changed.
- No new Search Console action needed for this documentation-only change.
- No production deployment claim: live observations above describe the existing site,
  not deployment of this repository record.
