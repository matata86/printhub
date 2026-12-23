# Changelog

## 0.13.2
- Gridfinity: wedges of joined boxes are 0.15 mm thinner per side and tapered at one end. The old ones did not go in (test print); boxes already printed take the new wedges.
- Baseplates: the connectors are 30 mm long and their lobes 0.2 mm wider across per side, so they grip in the pockets (test print). Plates already printed take the new connectors.

## 0.13.1
- Gridfinity: the parts are placed in the middle of the build plate instead of its front left corner.

## 0.13.0
- Boxes: cut-outs for your hand. Pick Cut-out, set the depth (a quarter to all the way to the floor) and the width, and click the front edge or a divider between rows.
- Boxes: label cards now sit at the back of the compartment, so the back rows stay readable. Choose lying (read from above, for a drawer) or upright (read from the front, for a shelf). A box printed earlier keeps its old place for the card, the cards fit both.
- Boxes: joined boxes are held by one long wedge in each corner instead of a stack of short ones (2 pieces instead of 10 at height 12). Print both halves with the same version.
- Baseplates: what is left of the shelf can be split in half to both sides (Half on each side), so the grid sits in the middle.
- Baseplates: longer connectors (30 mm instead of 20) at every cell boundary of a seam instead of every other one. They have play across and a wider pocket mouth, so they no longer push the pieces up. Print the pieces and the connectors with the same version.

## 0.12.2
- Fixed: prints sliced by PrintHub showed 0 g in ha-bambulab ("No such file or directory" in the Home Assistant log), so the filament use was unknown. The sent file is now cached under the name ha-bambulab expects.

## 0.12.1
- Boxes: a tidier page. Boxes and shelf baseplates have their own view, battery types show only after you pick Batteries, and rows, shape, labels, joining, filaments and saved boxes are folded, with a summary in the header.

## 0.12.0
- Boxes: label cards. Type a text for a compartment; the card slides into the front wall, or onto a ledge on the divider behind the front row, and is printed in two colors on its own plate.
- Boxes: the narrow right column can be 15 to 41.5 mm wide, and there is a narrow back row for what is left at the back of a drawer or shelf. The shelf card offers a box with the measure of its narrow cells.
- Baseplates for a shelf: enter its size, choose where the rest goes (solid edge or narrow cells) and how to fix them (laid, Ø3 countersunk screws, 6 × 2 magnets). The add-on cuts it into pieces for the plate and adds the connectors.

## 0.11.0
- Boxes: honeycomb holes in the walls and dividers you pick, or everywhere. Walls of filled compartments stay solid, a joined side has none.

## 0.10.0
- Boxes: heights of 3, 6, 9 … 33 units (up to 235 mm with the lip) instead of 2 to 6. Saved boxes with other heights keep them.

## 0.9.1
- Boxes: the blocks of coin cells end at the same height as those of AA and AAA instead of lower. The coin cells stand on a raised floor and stick out as before.

## 0.9.0
- Boxes: undo and redo, with buttons or Ctrl+Z and Ctrl+Y (Ctrl+Shift+Z).
- Boxes: the page uses the full width of a desktop screen, with the plan, the preview and the settings side by side.
- Boxes: the scoop is off by default.

## 0.8.0
- Boxes: a click on a divider between rows removes only the part you clicked, so compartments can be merged one by one. A click on the gap puts it back.
- Boxes: new filling "Solid with holes". A compartment becomes a solid block and you place circles, ellipses, rectangles, oval slots and hexagons in it: drag them on the plan, set their size, depth and angle, or let copies arrange themselves evenly.

## 0.7.5
- Boxes: back to grid infill. A further box with grid came out with a clean floor, so crosshatch only cost print time.

## 0.7.4
- Boxes: crosshatch infill instead of grid. Grid lines cross within one layer and the crossings showed through the floor as small bumps.

## 0.7.3
- Boxes: the space between batteries is a closed block instead of open gaps, so no dirt falls in. Boxes with batteries are printed with 8 % infill.

## 0.7.2
- Boxes: fixed the empty list of spools from the stock under "Other" filament.

## 0.7.1
- Boxes: batteries stand in a straight, evenly spaced grid over the whole compartment (no staggered rows, no blocks with wider gaps). A box may hold fewer of them than in 0.7.0.
- Boxes: CR2032 works from box height 3 and coin cells stand in one continuous row. A shallow row is deepened at the expense of its neighbour.
- Boxes: the filament can also be one that is not in the AMS: a spool from the stock of the PrintHub integration, or any material and color.
- Boxes: the 3D preview can be enlarged, rotated and zoomed.
- Boxes: "Open in Bambu Studio" on computers. The project is handed over through a signed Home Assistant link (the file is deleted after 15 minutes at the earliest, with the next export).

## 0.7.0
- New tab "Boxes": a Gridfinity box editor. Dividers are clicked into the plan, the 3D preview follows. A compartment can hold batteries: AA, AAA, 18650, 21700 and 9V upright in dense holes, CR2032 / CR1632 and LR44 on edge in slots. The page shows the total height with the batteries in.
- Boxes: narrow right column (39.5 mm), scoop, stacking lip in a second color, boxes wider than the print plate joined from more pieces with clips and wedges, saved boxes, and a print list that puts up to 60 pieces into one job on as many plates as needed. Slicing, AMS mapping and the print confirmation are the same as for any other job.
- The image now contains Node.js and OpenSCAD (WebAssembly build, GPL-2.0), it is about 25 MB larger to download.

## 0.6.9
- Job page: build plate picker (Textured PEI, Cool Plate, Cool Plate SuperTack, Engineering, High Temp, 3D Effect). The current choice comes from the sliced file; a new one is written into the project (`curr_bed_type`) and the job is re-sliced, so bed temperature and first-layer Z offset follow the plate. Not offered for files already sliced on the printer. The print confirmation shows the plate.

## 0.6.8
- Print profiles: the "Top rated" badge no longer stretches over the whole card width (it shared the `info` class with the card column).

## 0.6.7
- Print profiles: each card shows who published it ("by …"), a "Model author" badge for the designer's own profiles, the star rating with the number of ratings, downloads and the real plate count. The list follows MakerWorld's order (best rated first) and the best rated one is marked "Top rated".
- Default profile (link or share without a profile): the model author's own profile wins, then one made for P2S, then the best rated. A P2S profile by another user (often a single plate of a bigger set) no longer gets picked over the author's.
- Job page: shows the profile name and an "Other profile" button that opens the model's profile list.

## 0.6.6
- Status bar: an empty AMS slot is a small dashed dot again, not a tall dashed oval (the page empty-state style leaked into it). The empty-state class is now `empty-state`.

## 0.6.5
- Slicing: a one-plate MakerWorld project whose plate lists no objects (`model_settings.config` without `<model_instance>`) no longer fails with "The supplied file couldn't be read because it's empty". All objects of the build are put on plate 1 before slicing.

## 0.6.4
- Live print notification: progress-only updates are sent at most every 5 % and 3 minutes (the countdown keeps running on the phone). Short prints used to send an update every poll, and a day of printing ran into the Home Assistant cloud limit of 500 notifications a day.

## 0.6.3
- Jobs tab: new section "On the printer" lists the print files cached by ha-bambulab (thumbnail, name, size, date, newest first, 20 at a time). Tapping one creates a job that is already sliced, so it goes straight to "Ready" (time, filament, AMS mapping) without the slicer, and prints through the usual flow. A file without G-code is sliced as usual. Needs the ha-bambulab print history service (`bambu_lab/print_history`).
- New options `printer_host` (printer IP) and `printer_access_code` (LAN access code from the printer screen). With both set, the "On the printer" section lists the real content of the printer storage (the root and `/cache`, read over FTPS) instead of the ha-bambulab print history. Thumbnails come from the 3MF (downloaded once, small cache in `/data/sdcache`), and a file already on the card prints without any upload. Without the options the list falls back to the print history.

## 0.6.2
- Live print notification: "time left" is dropped from the text when the countdown is shown, and a space follows the separator before the countdown.

## 0.6.1
- Live print notification: a separator after the title, Android drew the countdown glued to it.
- Add-on icon.
- The "print finished" / "print failed" notification shows the last camera frame (the finished part) instead of the cover image; the cover is used only when the printer has no camera.

## 0.6.0
- Renamed to PrintHub and moved to the PrintHub repository. New slug `printhub`, prebuilt images on GHCR for amd64 and aarch64 (an add-on installed from the old private source has to be removed and installed again).
- Any ha-bambulab printer: `printer_serial` is optional (empty = the first printer found). Printer, AMS, camera and Filament Stock entities are found through the HA device and entity registries by translation key, so English or other-language entity IDs work.
- `notify_service` is optional and empty by default (no notifications).
- Panel in English, Czech and German, following the Home Assistant user's language; backend messages follow it as well, notifications and the status card use the Home Assistant system language. Option descriptions in English, Czech and German.
- Removed: the watch status sensor published by the add-on (the PrintHub integration provides it).
- Default options no longer contain a specific printer serial or phone.

## 0.5.1
- Discover: new tabs "For you" (personal MakerWorld recommendations, signed in only) and "Popular" (most liked of all time). The former "Popular" (`navKey=Trending`) is now called "Trending".

## 0.5.0
- Garmin watch state: every 30 s the add-on published a sensor with the printer state and attributes (progress, remaining time, end, layer, temperatures, AMS humidity, slots, camera and cover links, button entity IDs), sent only on change and at least every 5 min, `offline` when the printer drops. Moved to the integration in 0.6.0.

## 0.4.3
- Live notification: the progress bar takes the colour of the printed filament (white and black stay green), the nozzle is the slider, printer and target icons at the ends. Needs the HA app 2026.12+ on Android 16+, older versions ignore the key.

## 0.4.2
- Desktop card: the printer camera snapshot on the left (snapshot time, model cover as a badge), the cover when the light is off. The snapshot refreshes every 30 s while printing, otherwise every 5 min.

## 0.4.1
- Tags (#tag) on the model page are clickable and start a MakerWorld search.

## 0.4.0
- Live print notification on the phone (Android Live Update): progress bar, countdown to the end, model cover, layer. Works for every print, also one started from Bambu Studio. At the end it is replaced by a "Print finished" / "Print failed" notification with a picture.
- Card for the Picture widget on the home screen: `/media/p2s/karta.png` (progress, cover, AMS slots, humidity; temperatures when idle), shown in HA as a `local_file` camera.
- The job notification "Printing" is replaced by the live notification.

## 0.3.1
- Model gallery: arrows left and right on desktop, clickable dots and keyboard arrows.
- Print thumbnails from the cloud (S3 `binary/octet-stream`) load, object names on the plate have no extension and wrap.

## 0.3.0
- Discover: new tabs Collections (your MakerWorld collections including the Default Collection, collection page), Viewed (browsing history) and Printed (prints from the MakerWorld cloud).
- Model page: Like and Save buttons (add and remove from a collection; directly with one collection, otherwise a picker). Tiles show your own like and save.
- Job: plate preview from the 3MF and the list of objects on it when picking a plate.
- After scrolling past the search, the search field appears in the top bar.

## 0.2.2
- Gallery: empty margins around images of another aspect ratio are filled with a blurred copy of the photo.
- Black AMS spools and colour swatches have a thin outline, so they stay visible in the dark theme.

## 0.2.1
- Print speed shown as a label, the model gallery spans the full width on desktop.
- Contrast: solid buttons, labels and errors in a darker accent shade (white text at least 4.5:1), muted text on coloured surfaces easier to read.
- AMS: problems fixable by choosing a slot no longer block printing permanently (`slice_blocking` is separate); an empty slot and a material type mismatch block it.
- The Print button locks while confirming and sending, so there is no double submit.
- Retry for a failed or cancelled job.
- The status bar shows a lost connection together with the last known state.
- Accessibility: the stepper is a list with the current step, filters have `aria-pressed`, the gallery works with the keyboard.

## 0.2.0
- New look in Material 3 on top of the HA theme: navigation with an indicator, glass top bar with a progress ring, labels with icons, loading skeletons, animations.
- New Printer tab: camera snapshot (every 5 s), progress, end of print, layers, nozzle, bed and chamber temperatures, AMS with slots, humidity and temperature.
- Discover: search, pasting a link from the clipboard, filters, tiles with likes and downloads, author, infinite loading.
- Model: scrolling gallery, author, statistics, license, tags, collapsible description, profiles with a compatibility label.
- Jobs: plate previews, groups In progress / Ready / Earlier; detail with a stepper, AMS slot picking with tiles and toggles.
- API: `/api/printer/camera.jpg`, `/api/printer/cover`, extended printer state, author, statistics and model tags.

## 0.1.4
- Look follows the active Home Assistant theme (colours, light/dark mode, font, card radius); without HA the default HA colours.

## 0.1.3
- Thumbnails: the CDN shrinks photos to webp (400 / 1200 px), the image type is also recognised from the content (some photos arrive as application/octet-stream and did not load before).
- Model page: gallery of all photos (tap the large preview) and the description as plain text; a Chinese/Japanese/Korean description is shown in MakerWorld's machine translation.
- Larger gap between the slot circle and the material.

## 0.1.2
- Gap between the Print button and the notice below it.

## 0.1.1
- A 3MF made for another printer (by `printer_model` / `printer_settings_id` in the project) is re-sliced for the P2S with stub profiles: process preset by `layer_height` (nearest of 0.08 to 0.28), walls, infill, supports, brim and other keys carried over from the project (no speeds or accelerations), as many filaments as the project (Generic <type> @BBL P2S with the project colour). The result carries a warning.
- MakerWorld: the primary P2S profile is preferred, then a P2S in the extended compatibility, then the first profile (always re-sliced). Profile labels "P2S", "P2S (will be re-sliced)", "Other printer (will be re-sliced)".
- Fix in `api/status`: the slot `name` is the filament name from the slot sensor (it was a number from the remaining-grams sensor); new field `remaining_g`, shown in the slot circle title.

## 0.1.0
- First version: backend (ingress server, MakerWorld client, job queue, slicer client, output checks, AMS mapping, printing through ha-bambulab, notifications, receiving shares from the app).

### Fixes after review (0.1.0)
- Stopping the add-on no longer turns unfinished jobs into "Cancelled", they are restored at start.
- Thumbnails: whole body read, only PNG/JPEG/WebP/GIF, CSP header, S3 only `s3*.amazonaws.com` hosts.
- Actions from notifications and shares are accepted only from an HA administrator (or `allowed_user_id`); the Print button is bound to the result version.
- The printer state is checked again before a print starts; checks of the plate G-code and 3MF item sizes; log redaction including tracebacks.
