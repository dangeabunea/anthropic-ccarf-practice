# Rose Studio retro icons

Start with the action someone should recognize at a glance. In the exam icon, three answer rows establish the choice, a filled radio identifies the selection, and a check confirms it. For another subject, choose its own recognizable silhouette and one focal symbol. The computer, quiz, and skyline belong to the exam artwork. The shape, color, and motion rules below can travel across subjects.

## Visual references

| Reference | What to carry forward |
| --- | --- |
| [LCD exam study](../site/assets/exam-lcd-charcoal.png) | Modern LCD silhouette, peach bezel, charcoal screen, plum environment. Fine pixels inside a softly rounded tile. |
| [Compact exam study](../site/assets/exam-icon-simple-16.png) | A question, three strokes, and a check can carry the idea at 16 px. Use this as a simplification reference. The site favicon uses the retro PC with scanlines. |
| [Selected answer study](terminal-exam-success-green.png) | A borderless forest-green check reads clearly on a pale sage selection bar. |
| [Animated correct answer](../site/assets/exam-lcd-charcoal.gif) | A small ring of sage pixels expands and fades around the middle check. The rest of the scene stays still. |

## Drawing a new icon

1. **Block in the silhouette at the intended size.** Use a compact, nearly square composition. For a scene tile, start with a corner radius around 8% of its width, as in the default icon. Keep the area beyond the tile transparent. A standalone object can use its own silhouette.
2. **Choose where the pixels belong.** Draw hardware and other large forms with clean contours and restrained shading. Put fine square steps on diagonals, checks, prompts, and small corner highlights. Use square ends on short strokes. Give related glyphs a common grid and similar visual weight. Check that gaps such as the space below a question mark survive reduction.
3. **Assign colors by role.** Follow the [Rose Studio palette](visual-design.md). Plum carries the setting. A charcoal screen (target `#29282D`) separates information from a plum scene. Use peach `#FBE2D5` for light hardware, muted lavender `#CDBBD0` for secondary marks, and persimmon `#E7713F` or light persimmon `#FCA16D` for the question or point of attention. Use forest green `#3B654F` on a light selection bar, or a lighter sage on charcoal. Pair success with a check so its meaning survives a change in color.
4. **Spend detail where there is room.** For a challenge illustration, a low skyline, receding grid, or a little ordered dithering in shadows can suggest a game world. Keep the area behind the main glyph quiet. For a small utility icon, spend those pixels on the action instead. At 16 px, individual keys, window controls, and radio rings can merge. Try a simpler drawing if the action disappears.

## Animating a state

Finish the still icon first. The selected or completed state should already be clear in that frame. Animate one cue where the change happened. In the reference GIF, the check remains visible while small sage pixels move a short distance outward and fade. The monitor, background, and palette stay fixed, which keeps the eye on the answer.

The reference is a **384 × 384 GIF, 12 frames per second, with a three-second loop**. Use that as a starting point for similar feedback. Leave a quiet hold between pulses and check the seam where playback restarts. Export a still PNG alongside the animation. For web use, serve the still by default and select the animated source under `(prefers-reduced-motion: no-preference)`. Use an empty alt attribute beside an equivalent text label, or a meaningful accessible name when the icon stands alone.

## Export and review

Keep the full-size PNG and export each required size directly from that master. The [retro PC favicon set](../site/assets/retro-pc-icons/) contains 16, 32, 64, 96, and 128 px transparent PNGs. Save alternatives separately from the default assets.

Inspect the files at actual size on blush and dark surfaces. Can you identify the subject? For a state icon, can you tell which item changed? Check the transparent corners for a fringe. For a GIF, watch a full loop for palette flicker, movement outside the focal area, or a jump at the restart.

**Example brief for a new icon:** “Draw an archive tray on a plum tile with softly rounded corners. Use a peach folder and a single persimmon tab as the focal detail. Give the folder cutout fine pixel steps. For the animated version, lower the folder one step into the tray and hold on the completed state.”
