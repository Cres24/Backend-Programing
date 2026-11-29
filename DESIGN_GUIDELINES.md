# Project Design System & Pre-Launch Standards

This project follows strict engineering and architectural UI standards. To prevent generic or "vibe-coded" aesthetics, the following rules and theme specifications are strictly enforced across all pages and modules.

---

## 1. Multi-Theme Architectural Studio Engine
The application provides three built-in engineering themes via `data-theme` on `<html>`:

1. **Dark Workstation (Default: `[data-theme="dark"]`)**:
   - Deep aerospace titanium and precision slate (`#080c14`, `#0d1424`, `#111a2e`).
   - Architectural drafting grid (`rgba(56, 189, 248, 0.07)` major, `rgba(255, 255, 255, 0.025)` minor).
   - High-contrast typography with precision cyan (`#38bdf8`) and cobalt (`#0284c7`) accents.

2. **Swiss Architectural Drafting Paper (`[data-theme="light"]`)**:
   - Warm drafting paper and clean technical white canvas (`#f1f5f9`, `#ffffff`, `#f8fafc`).
   - Deep ink typography (`#0f172a`) with architectural graphite borders (`#cbd5e1`, `#94a3b8`).
   - Technical blue (`#0284c7`) and drafting amber (`#d97706`) accents.

3. **Cyanotype Blueprint (`[data-theme="blueprint"]`)**:
   - Authentic architectural cyanotype blue canvas (`#031427`, `#062343`, `#082d56`).
   - High-precision cyan drafting grid rules (`rgba(56, 189, 248, 0.16)`).
   - Crisp white and sky-cyan line work (`#f0f9ff`, `#38bdf8`).

### Color Rules:
- **No Purple Gradients**: Purple, indigo, and violet gradients (e.g. `#8b5cf6`, `#6366f1`, `#4f46e5`, `#c084fc`) are strictly prohibited.
- **No AI-Slop Photos**: No generic AI-generated imagery or stock photos. All visualizations use clean vector SVGs or architectural CSS canvas blueprints.

---

## 2. Geometry & Controls
- **No Pill-Shaped Buttons**: Rounded pill buttons (`border-radius: 9999px`, `30px`, `20px`) are forbidden.
- **Standard Border Radii**:
  - Buttons and Steppers: `4px` to `6px`.
  - Badges and Status Tags: `2px` to `4px`.
  - Cards and Canvas Containers: `6px` to `8px`.
  - Rulers and HUD: `2px` to `4px`.

---

## 3. Typography & Copywriting
- **No Vague Hero Text**: Avoid hype or empty marketing copy (e.g., "Revolutionize your dining experience"). Use concrete, technical, and descriptive language (e.g., "Architectural seating configuration, floor dimensions, and furniture layout").
- **No Em Dashes**: Never use em dashes (`—`) or en dashes (`–`). Use colons, commas, slashes, or standard hyphens.
- **No Emoji Icons**: Emojis (🍽️, 📐, 🏛️, 🚪, 🍸, 🍴, ✨, 🔄, 💡) must not be used as UI icons. Replace with handcrafted, accessible 24×24 SVG line icons (stroke: 1.5px–2px).

---

## 4. Data & Analytics Integrity
- **No Fake Reviews**: No fake testimonials, star-rating badges, or marketing quotes.
- **No Fake Metrics**: All metrics displayed must be computed live from actual application state:
  - Total Seats: calculated dynamically from the floor plan array.
  - Table Count: live count of active tables.
  - Floor Area: calculated from `width × depth` (m²).
  - Seating Density: calculated from `seats / area`.
  - Comfort Classification: computed mathematically from `area / seats`.

---

## 5. Animation & Motion
- **No Over-The-Top Animations**: No bouncy physics (`cubic-bezier(0.34, 1.56, 0.64, 1)`), no pulsating scale distortions, and no parallax scroll bloat.
- **Subtle State Feedback**: State changes use instant or standard 0.15s opacity/border-color transitions or clean outline rings.

---

## 6. Launch Readiness Checklist
- [x] **Custom Domain Configuration**: `CNAME` file deployed (`dininghall.studio`) with DNS records documented in `DOMAIN_SETUP.md`.
- [x] **Favicon**: Clean vector SVG favicon (`favicon.svg`) linked in all HTML document heads.
- [x] **No "Made with AI" Tags**: Completely free of AI generation watermarks, badges, or meta tags.
- [x] **Privacy Policy**: Comprehensive `privacy.html` accessible from site navigation and footer.
- [x] **Terms and Conditions**: Comprehensive `terms.html` accessible from site navigation and footer.
- [x] **Functionality Parity**: 100% of calculation routines, floor switching, chair distribution algorithms, steppers, and persistence mechanisms remain intact.
