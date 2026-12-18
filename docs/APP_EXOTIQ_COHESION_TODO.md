# `app.exotiq.ai` Cohesion & Polish Checklist

> Handoff checklist for the `app.exotiq.ai` engineering agent so the Command Center, Auth funnel, and Marketing site (`exotiq.ai`) operate as one seamless, high-converting system.

## P0 — Conversion & Funnel Cohesion (Fix First)

### 0. Remove All Stale `0% Commission` / `0% Fee` Claims & Align Two-Side Positioning (2026-12-18)
- **Why:** Exotiq is actively evolving its pricing and take-rate strategy across the full stack (Command Center for operators, Drive Exotiq on the renter side). Do **not** promise `0% commission`, `0% fees`, `no commission`, or `zero fees` for direct bookings anywhere on `app.exotiq.ai`, `exotiq.rent`, or `driveexotiq.com`.
- **Target positioning:**
  - **Exotiq Command Center** (`app.exotiq.ai`): Agentic operating system for exotic rental fleets (operator software).
  - **Drive Exotiq** (`driveexotiq.com` / `exotiq.rent`): The renter side (booking experience and marketplace).
  - **Fees:** Keep marketing surfaces focused on Command Center software pricing (`$39`/car/mo Pro, `$29`/car/mo Business, custom Enterprise) and note that standard Stripe processing fees and any applicable Drive Exotiq service/marketplace terms are covered during onboarding/walkthrough (and use the term **"Service fee"** inside checkout/legal per `POLICY_ALIGNMENT_HANDOFF_2026-10.md` §3.3). Do not publish unreleased/evolving take-rate percentages on public acquisition pages until finalized.

### 1. Retire the Duplicate Marketing Page on `app.exotiq.ai/`
- **Current issue:** Unauthenticated visitors landing on `https://app.exotiq.ai/` see a second, older marketing page with outdated messaging, broken demo embeds, and conflicting trial copy that competes directly with `https://exotiq.ai`.
- **Target behavior:**
  - Unauthenticated requests to `https://app.exotiq.ai/` should redirect cleanly to `https://app.exotiq.ai/auth` (sign-in screen) with a clear subtle link back to `https://exotiq.ai` ("New to Exotiq? Book a 30-min walkthrough → `https://exotiq.ai/demo`").
  - Authenticated requests continue redirecting straight to `/dashboard`.

### 2. Align Trial & Credit Card Capture Messaging Across Surfaces
- **Agreed positioning across `exotiq.ai` and `app.exotiq.ai`:**
  - Primary public acquisition motion is **founder-led 30-minute walkthrough demos** (`https://exotiq.ai/demo` → `https://calendly.com/hello-exotiq/30min`).
  - During/after onboarding, operators start a **30-day free trial with a credit card on file**:
    - Exact unified copy: **`30-day free trial · Card on file, $0 charged for 30 days · Cancel anytime`**
    - Remove all stale `"No credit card required"` copy anywhere in `app.exotiq.ai` checkout, billing, or auth screens.
  - Ensure Stripe Checkout / SetupIntent captures the payment method cleanly with a 30-day trial period (`trial_period_days: 30`) and `$0` due today.

### 3. Fix `/auth` Query Handling, Layout, and Links
- **`?trial=true` / `?mode=signup` bug:** Currently `/auth?trial=true` ignores the query param and opens the Sign In tab. Respect `?mode=signup` and `?trial=true` by activating the Sign Up flow immediately.
- **Wrong email domain (`hello@exotiq.com`):** Remove the misplaced `"Contact for Demo"` (`mailto:hello@exotiq.com`) button above `"OR CONTINUE WITH"` on `/auth`. Replace any `hello@exotiq.com` references across the repo with `hello@exotiq.ai` and point demo requests to `https://exotiq.ai/demo`.
- **Clickable brand logo:** Make the Exotiq logo on `/auth` link cleanly back to `https://exotiq.ai`.
- **Sign Up vertical clipping at `1440×900`:** Ensure the Sign Up card scrolls cleanly or uses tighter vertical rhythm so the submit CTA and footer links never clip below the viewport fold without scrolling.
- **Orphaned SMS consent checkbox:** On Sign Up, either show the optional phone number input field right above the TCPA SMS consent checkbox (unchecked by default, matching `https://exotiq.ai/sms-terms`) or hide the SMS checkbox when no phone field is collected.

### 4. Fix Broken Demo / Video / Calendly Endpoints (If Any Remain Referenced)
- **CSP blocking Calendly:** Add `https://assets.calendly.com` and `https://calendly.com` to `script-src` / `frame-src` / `style-src` if Calendly is ever embedded inside `app.exotiq.ai` (or simply route all demo booking links to `https://exotiq.ai/demo`).
- **404 Enterprise Calendly URL:** Replace any occurrences of `https://calendly.com/exotiq/enterprise` (returns 404) with `https://exotiq.ai/demo` or `https://calendly.com/hello-exotiq/30min`.
- **Broken 78-second video URL:** Remove or replace broken `/__l5e/.../exotiq-platform-overview.mp4` (currently returns Netlify HTML fallback instead of MP4).
- **Broken `/demo` Edge Function (HTTP 503):** Remove or repair any `/demo` form handler returning `503`.

---

## P1 — In-App UI Polish Observed During Live Demo Captures

These minor visual issues were observed during our authenticated `1440×900` and `390×844` Command Center audit (`Exotic Demo Fleet`):

1. **Double `exotiq` wordmark in desktop layout:** When the left sidebar is expanded, the `exotiq` logo appears both at the top-left of the sidebar AND immediately beside it in the top header bar. Show the logo in the top bar **only** when the sidebar is collapsed (or on mobile).
2. **Dashboard 30d Revenue card footnote discrepancy:** Under the 30-day revenue sparkline (`$3,985,289`), the footnote displays `$0 collected today` while the primary top-right KPI strip shows `$64,051 Collected` for `Today`. Reconcile both metrics to the same source of truth.
3. **Modal close (`×`) button overlapping status/rate badges:** On vehicle detail and inspection modals, add right padding (`pr-10`) to the modal header row so the top-right `×` close button never touches adjacent status pills or rate badges.
4. **Margin KPI number wrapping around `~1024px`:** Long formatted dollar values (e.g., `$2,895,497.20`) wrap mid-decimal (`$2,895,497.2` / `0`) on medium desktop widths. Apply `tabular-nums whitespace-nowrap` and responsive clamp/abbreviated display (or omit `.00` cents on 7-figure totals).
5. **Mobile (`390×844`) Dashboard sparkline clearance:** Add `mt-2` spacing between the `Collected` KPI label and the sparkline SVG on mobile widths so stroke peaks never touch the label baseline.
6. **Mobile (`390×844`) MotorIQ floating `+` button overlap:** On mobile MotorIQ view, the floating action `+` button overlaps the `"Review all rate changes"` action bar at the bottom right. Increase bottom padding (`pb-24`) or dock the CTA inline on mobile.
7. **Demo tenant hygiene (`Exotic Demo Fleet`):** Filter or archive `Exotiq Canary` synthetic QA rows from the default Customers list so live founder demos show clean realistic VIP profiles.

---

## P2 — Legal & Consent Parity
- Keep `https://app.exotiq.ai/terms` live as the canonical **Exotiq Command Center Platform Agreement** (linked from `https://exotiq.ai/terms#operator-terms`).
- Keep `https://exotiq.rent/terms` live as the canonical **Drive Exotiq Terms of Service** (linked from `https://exotiq.ai/terms#renter-terms`).
- Once U.S. Copyright Office DMCA Designated Agent registration is completed, share the official registration number and agent contact details so `exotiq.ai/dmca` can be published cleanly.
