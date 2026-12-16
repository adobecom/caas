# C2 styles compared with the December handoff

Reviewed December 16, 2026 against [Carlos’s c2 branch at b87fd58](https://github.com/adobecom/caas/commit/b87fd58). This compares source rules with selected Figma layers. Computed values can vary with the actual markup, viewport, fonts and theme.

## Preview the differences

Open [the demo](../html/c2-test-page.html) on a built site and choose Base or Small with either filter. Toggle the simulation to compare selected measurements on the same mock content. This is a partial CSS simulation. It does not reproduce the Figma assets, fonts, top filter redesign or breakpoint changes.

After changing the spec variables, regenerate the demo with `node_modules/.bin/lessc html/c2-review.less html/c2-review.css`. Keep the demo stylesheet outside the production bundle.

## Using the shared LESS file

[Open c2-tokens.less](../less/components/consonant/c2-tokens.less). The main stylesheet imports it once. Use the active role variables inside C2 selectors. For example, both the wrapper track and the panel consume `@c2-sidebar-width`. Changing that one value updates both. Keep the grid gap independent of the space between the sidebar and results.

`@c2-spec-*` records handoff values available for implementation. These do not change the rendering until a component uses them. After validating a difference, point the active variable at its spec counterpart. For a new component, use a spec variable directly where the design and behavior agree. Never change the shared legacy breakpoint to fix just C2.

## Filter comparison

| Area | Figma | Current branch | Action |
| --- | --- | --- | --- |
| [Left filter](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=4985-234806) | Example frame 418.25px, right padding 8px | Panel 252px, grid separation 16px | Keep authored container constraints. Confirm intended panel width before using a single frame as a fixed size. |
| Search in both orientations | Height 40px, pill radius 75px, 1px border | Left minimum 44px, radius 24px | Compare the visible input and hit area. Both radii can produce the same pill shape. Keep focus and clear controls usable. |
| Selected items | 8px gap, padding 16px on top and sides, 24px below | Left gap 8px by 12px, 24px below | Check two lines of translated selections. |
| [Top filter](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=4985-234810) | 24px between filters, 16px left inset, search 100–250px | Top Items.jsx adds selected classes. No dedicated C2 top layout in this diff. | Build and test wrapping independently. The [wrapped example](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=4985-234765) measures 64px tall. |
| [Modal transition](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=4985-234229) | Modal through 1023px, inline from 1024px | 1200px in LESS and React, including Left/Panel.jsx | Check the 1024–1199px range. Coordinate DOM behavior, focus and styling in the same change. |
| Grid | [Ups Grid](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=3723-18790) includes work in progress | 8px gap, README previously said 12px | Document actual CSS. Confirm final gutter separately. |

## Card comparison

| Area | Figma | Current branch | Action |
| --- | --- | --- | --- |
| [Base](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=4998-260132) | 448px minimum. Example media 414 × 207. Notes allow ratio alternatives subject to crop quality. | C2 base specifies 16:9. The 448px minimum for legacy one-half does not automatically apply to C2 base. | Check actual crops and short cards before choosing a ratio. |
| [Small](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=5059-343813) | Two heading lines, three body lines | Shared card defaults use two and five. No small-specific three-line override. | Test with and without an eyebrow. The adjacent paragraph rule also caps height. |
| Base typography | Heading weight 900, body 400. Two and five lines respectively. | Shared defaults 700 and 400, two and five lines | Verify font availability and token aliases before changing heading weight. |
| Surfaces | Background and stroke notes call for 24px padding | Both C2 card content blocks use 16px | Add a surface modifier once the variant mapping is defined. |
| Actions | Align to bottom of tallest row, left aligned | C2 reverses the footer row and changes cell alignment | Check single and multiple actions, RTL, dates, and unequal copy lengths in browser. |
| [Horizontal](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=5059-346379) | 130px tall, media 115px or 180px for one-up, four heading lines, no footer | No dedicated C2 horizontal renderer in this diff | Validate against the existing horizontal card before adding a renderer. |

## Token names to resolve

The [base instance](https://www.figma.com/design/hVUf8gwf7USwNGpYKPqKgo/C2---Cards?node-id=4998-260183) exposes the following aliases. Check resolved values in each theme before binding them to CSS.

| Role | Figma token |
| --- | --- |
| Heading | `s2a/heading/heading-6`, line height `s2a/typography/line-height/title-6`, color `s2a/color/content/heading` |
| Body | `s2a/body/body-md`, color `_c2/component/card/subtle-text` |
| Card and media corners | `s2a/border/radius/md` |
| Content inset, eyebrow gap, copy gap | `s2a/spacing/md`, `s2a/spacing/xs`, `s2a/spacing/2xs` |
| Search fill and border | `s2a/color/background/subtle`, `s2a/color/border/subtle` |

## Verify a future change

Use the branch demo with `?v=c2` and explicitly set `collection.cardStyle` to `c2-base-card` or `c2-small-card`. The demo starts with `1:2`. Switching the wrapper alone does not select either new renderer. Compare left and top filters at 375, 768, 1023, 1024, 1199, 1200, 1279 and 1280px. Check light and dark themes, keyboard access and long text. Repeat with the existing card style and C2 disabled.
