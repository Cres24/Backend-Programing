# Custom Domain Configuration Guide

## Target Domain
- **Configured Custom Domain**: `dininghall.studio`
- **Root CNAME file**: `Exp1/CNAME`

## DNS Records Configuration

To connect and bind your custom domain to this deployment, add the following DNS records with your registrar or DNS provider (Cloudflare, Namecheap, Route 53, etc.):

| Type  | Host / Name | Value / Target                 | TTL   | Proxy Status |
|-------|-------------|--------------------------------|-------|--------------|
| CNAME | `www`       | `dininghall.studio`            | Auto  | Enabled      |
| A     | `@`         | `185.199.108.153` (Server IP)  | Auto  | DNS Only / Proxied |
| A     | `@`         | `185.199.109.153`              | Auto  | DNS Only / Proxied |
| A     | `@`         | `185.199.110.153`              | Auto  | DNS Only / Proxied |
| A     | `@`         | `185.199.111.153`              | Auto  | DNS Only / Proxied |

## SSL / TLS Certificates
1. Automatic certificate generation via Let's Encrypt / Cloudflare Edge Certificates.
2. Minimum TLS version: TLS 1.3 enforced.
3. HTTP to HTTPS automatic redirection enabled.

## Launch Verification Status
- [x] Custom Domain CNAME file deployed: `dininghall.studio`
- [x] Favicon configured: SVG geometric architecture icon linked in `<head>`
- [x] Privacy Policy page linked and deployed: `privacy.html`
- [x] Terms and Conditions page linked and deployed: `terms.html`
- [x] "Made with AI" tags completely removed / absent
- [x] Zero AI-slop stock photos (pure vector SVG & CAD canvas)
- [x] Zero fake reviews / zero fake metrics
- [x] Zero purple gradients (clean dark slate architectural palette)
- [x] Zero pill-shaped buttons (standard 4px - 6px radius)
- [x] Zero emoji icons (clean SVG vector icons)
- [x] Zero em dashes (clean punctuation and semantic copy)
- [x] Zero over-the-top bouncy animations
