# Add-on: print from your phone

The PrintHub add-on prints MakerWorld models on a Bambu Lab printer from your phone. It downloads the model, slices it in Home Assistant, shows print time, filament and the mapping to the AMS slots, and starts the print through ha-bambulab only after you confirm. It runs through ingress only (a panel called "PrintHub" in the sidebar) and exposes no port. The panel follows the language of your Home Assistant user (English, Czech, German; other languages fall back to English).

It needs Home Assistant OS or Supervised. The add-on is optional: the [integration](installation.md) works without it.

## Install

1. **Settings, Add-ons, Add-on store, three-dot menu, Repositories**, add `https://github.com/matata86/printhub`.
2. Install **PrintHub**, start it and open the panel from the sidebar.
3. Install the slicer (see Requirements) and check `slicer_url`.

## How it works

1. Sign in to your Bambu / MakerWorld account with an e-mail code (the token is stored only in `/data/auth.json`, the password is never stored).
2. Pick a model (search, popular, likes, collections) or paste a link. You can also share a model from the MakerWorld app to Home Assistant, or upload your own 3MF or STL.
3. The add-on downloads the model, slices it, and shows print time, filament and the mapping to AMS slots.
4. The print starts only after you confirm it in the panel or with the button in the notification.

The Jobs tab also lists the print files already on the printer (section "On the printer"). Tap one to get it ready to print without slicing again.

While a print runs, the add-on sends a live notification (progress, time left, model cover) if `notify_service` is set, and redraws a status card at `/media/p2s/karta.png` (show it in Home Assistant with a `local_file` camera, for example in a Picture widget).

## Gridfinity boxes

The **Boxes** tab draws Gridfinity boxes (42 mm grid, 7 mm height units, up to 6 × 6 cells and 33 units high, 235 mm with the lip; the editor offers heights in steps of 3 units) without any modelling:

1. Set the width, depth and height. Click the grid lines in the plan to add or remove dividers, or set the number of rows and compartments under **Rows and compartments**. Less used settings are folded; the header of each shows what is set inside. A click on a divider between rows removes only the part you clicked, a click on the gap puts it back. Undo a change with the Undo button or Ctrl+Z, redo it with the Redo button or Ctrl+Y.
2. To store batteries, pick **Batteries** and their type and click a compartment. AA, AAA, 18650, 21700 and 9V stand upright in evenly spaced holes in a closed block with sparse infill, so no dirt falls between them; coin cells (CR2032, which also takes CR1632, and LR44) stand on edge in slots, in one continuous row. When the box is low or the compartment shallow, the editor makes the row deeper at the expense of its neighbour. The page shows the total height with the batteries in: check it against your drawer, and note that nothing can be stacked on such a box.
3. For tools and small parts pick **Solid with holes**, click a compartment and add circles, ellipses, rectangles, oval slots or hexagons. Drag them on the plan, set their size, depth and angle, or let copies arrange themselves evenly. The sizes are those of the hole, so add some clearance. Only a rectangular compartment can be filled.
4. Choose the filament of the box and of the lip: an AMS slot, or **Other** for a spool that is not in the AMS (from the stock of the PrintHub integration, or your own material and color). Load it into the AMS before you start the print. Both filaments must be the same material.
5. **Slice this box**, or collect more boxes with **Add to print** and slice them as one job. Several plates are made when one is not enough.
6. On a computer you can choose **Open in Bambu Studio** instead of slicing in Home Assistant. The browser asks whether to start Studio, and Studio warns about a file from an unknown source; confirm both. Studio needs its network plugin installed and must be able to reach the address you opened Home Assistant on. The file link is valid for 15 minutes.

**Honeycomb** puts hexagonal holes into walls and dividers: pick the tool and click a wall or a divider, or switch on **Honeycomb everywhere**. Walls of filled compartments stay solid and a joined side has no wall.

**Baseplates for a shelf**: switch to them at the top of the page, enter the width and depth of the shelf, choose the side the rest goes to (or half on each side, so the grid sits in the middle) and whether it becomes a solid edge or narrow cells (from 15 mm), and the fixing: just laid or taped, Ø3 countersunk screws (head up to 6 mm), or 6 × 2 magnets for a metal shelf. The add-on cuts the shelf into pieces that fit the plate and adds 30 mm connectors that hold them from below at every cell boundary. Print the pieces and the connectors with the same version. Screws and magnets sit near the four corners of each piece; a piece one cell wide has none. Boxes for narrow cells are drawn with **Narrow right column** and **Narrow back row**; the shelf card offers a button with the exact measure. Boxes are not mirrored for a rest on the left or in front (the narrow column is always right, the row at the back).

The button in the corner of the preview enlarges it; in the large preview drag to rotate the box and zoom with the wheel or two fingers.

| Battery | Total height with batteries | Lowest box |
|---|---|---|
| AA | 56.3 mm | 3 units |
| AAA | 49.7 mm | 3 units |
| 9V | 49.5 mm | 3 units |
| 18650 | 76.8 mm | 3 units |
| 21700 | 80.8 mm | 3 units |
| CR2032, CR1632 | 25.8 mm | 3 units |
| LR44 | 17.4 mm | 3 units |

A box longer than 6 cells is made of two or more pieces: open the facing sides under **Join another box**. Clips for the floor and two wedges (one in each corner, as long as the box is high) are added to the print automatically. **Narrow right column** and **Narrow back row** make the last column or the back row 15 to 41.9 mm (39.5 mm by default) for a drawer or shelf whose size is not a multiple of 42 mm.

**Labels**: under **Labels**, type a text (24 characters at most) for an empty compartment at least 39 mm wide in a box of height 3 or more. The 36 × 12 mm card sits at the back of the compartment, so the back rows stay readable. **Lying**, it slides from the front onto a ledge and is read from above (drawer); **upright**, it slides from above into a pocket and is read from the front (shelf). The compartment needs a wall behind it; when that wall has a cut-out, the card moves below it. The cards are printed on a plate of their own in two colors (the text in the lip color).

**Cut-out for your hand**: pick the **Cut-out** tool, set the depth (¼ to the floor) and the width, and click the front edge or a divider between rows. A second click with the same settings puts the wall back. The wall has to be at least 28 mm wide.

## Requirements

- The ha-bambulab integration (3.0.0-beta2 or newer) with the printer in LAN Only + Developer Mode.
- The Bambu Studio API add-on as the slicer, from the third-party repository [giorgioparri/homeassistant-addons](https://github.com/giorgioparri/homeassistant-addons), reachable at `slicer_url`. It is not part of PrintHub.
- Storage inserted in the printer (otherwise the upload fails with error 553).
- Optional: the PrintHub integration; its slot sensors add the remaining grams to the AMS slots.

## Options

| Option | Meaning |
|---|---|
| `printer_serial` | Serial number of the printer as known to ha-bambulab. Empty = the first ha-bambulab printer found. Printer entities are found through the entity registry, so their entity IDs and language do not matter. |
| `printer_host`, `printer_access_code` | IP address of the printer and its LAN access code (shown on the printer screen). With both set, the list "On the printer" shows the real content of the printer storage (root and `/cache`, read over FTPS on the local network) and a file already on the card is printed without uploading it. Empty = the list falls back to the ha-bambulab print history. |
| `notify_service` | Notify service of your phone (without `notify.`). Empty = no notifications. |
| `allowed_user_id` | ID of the Home Assistant user whose notification actions (Print, Cancel) and MakerWorld shares are accepted. Empty = the event must come from a Home Assistant administrator (any `mobile_app` device can fire an event, so the sender is checked). |
| `slicer_url` | Address of the slicer API. |
| `default_timelapse`, `default_bed_leveling` | Default print options. |

## MakerWorld

!!! warning "Unofficial client"
    MakerWorld has no official API. The add-on is an independent, unofficial client that uses **your own** account and can stop working at any time when MakerWorld changes its site. It respects the site's limits and does not work around them: on a captcha (HTTP 418) it stops talking to MakerWorld for 6 hours, and when the daily download limit is reached it shows a message. Check the license of every model before you print or share it. The project is not affiliated with MakerWorld or Bambu Lab.

## Notes

- Slicing uses the Bambu Lab P2S 0.4 nozzle profiles. Other printer models can be monitored, but slicing for them is not supported yet.
- Modified 3MF files stay on your server (`/data/jobs`, `/media/ha-bambulab`) and are not uploaded anywhere.
- The watch status sensor is provided by the integration, not by the add-on, see [Watch app](watch.md).
