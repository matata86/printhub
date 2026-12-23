// Gridfinity box: any size, own compartments, stacking lip, battery holders, sides that join to another box.
// Example: openscad -o x.stl -D nx=3 -D ny=2 -D height=6 -D 'rows=[[1,[1,2],["AA",""]]]' gridfinity.scad
nx = 2; ny = 2;        // grid cells of 42 mm
height = 3;            // units of 7 mm
rows = [[1, [1]]];     // rows front to back: [[depth, [widths left to right], [filling per compartment]], ...]; depths and widths are ratios, the last list is optional
                       // filling: "" = none, "AA" = battery, [[shape, x, y, width, length, depth, angle], ...] = solid block with holes, in mm from the front left corner of area()
open = [];             // removed parts of dividers [[r, i, k], ...]: between compartment i of row r and compartment k of row r+1; fillings of merged compartments belong to the front one
hex = [];              // honeycomb holes [walls [left, right, front, back] as 0/1, vertical dividers [[r, i]] left of compartment i, dividers behind a row [[r, i, k]] like open]
narrow = false;        // true = the rightmost column is 39.5 mm instead of 42 (drawers that are not a multiple of 42), a number = its width 15..41.9
narrow_y = false;      // the same for the back row
labels = [];           // places for label cards [[row, compartment]] at the back of the compartment, below its upper edge
stand = false;         // label cards: false = lying on a ledge, read from above (drawer), true = upright, read from the front (shelf)
cuts = [];             // hand openings [[r, i, k, depth in % (100 = down to the floor), width in %]]: in the divider like open, r = -1: in the front wall at compartment k of the front row
scoop = 8;             // radius of the scoop at the front of a compartment, 0 = none
t = 1.2;               // outer wall
tp = 1.2;              // divider
gap = 0.5;             // how much smaller than its grid cells the box is (calibration knob)
narrow_column = 39.5;
join = [0, 0, 0, 0];   // sides to join to another box [left, right, front, back]: no wall there, clips in the floor + wedges in the corners
jc = 0.05;             // joint clearance per side (calibration knob: loose = less, cannot be pushed in = more)
jl = 0.1;              // the same for wedges longer than 40 mm, they rub along their whole length
jw = 0.15;             // the wedge is that much thinner per side than its groove (test print 2026-12-23: 0.2 per side in total fits a 14 mm wedge)
bc = 0.6;              // how much larger than the battery its hole is (calibration knob)
part = "";             // "body" / "lip" = below / above the stacking plane (lip in another color), "clip" / "wedge" = joint parts, "cells" = the batteries (for checks)
preview = [];          // [body color, lip color]: colored box with batteries

u = 42; $fn = 48;
fn = len(preview) == 2 ? 32 : 96;   // coarser battery holes make the preview several times faster
function short(v) = v == true ? narrow_column : is_num(v) ? v : u;
assert(short(narrow) == u || !join[1], "the narrow column ends at the drawer wall");
assert(short(narrow_y) == u || !join[3], "the narrow row ends at the drawer wall");
W = (nx-1)*u + short(narrow) - gap;
D = (ny-1)*u + short(narrow_y) - gap;
function sx(i) = i == nx-1 ? short(narrow) : u;   // width of column i
function sy(j) = j == ny-1 ? short(narrow_y) : u; // depth of row j
function zx(i) = -(W + gap)/2 + i*u;              // its left edge
function zy(j) = -(D + gap)/2 + j*u;              // its front edge
H = 7*height;          // stacking plane of the next box; the lip is above it
zf = 5.75;             // top of the floor
lip = 3.9;             // the full profile is 4.4, the tip is cut to 0.5 mm so that it prints
zp = H - 1;            // divider height, the upper box sits up to 0.35 mm lower
eps = 0.01;
sc = min(scoop, zp - zf);

module rr(w, d, o) { r = max(3.75 - o, 0.8); offset(r) square([w - 2*o - 2*r, d - 2*o - 2*r], center = true); }
// column of layers [z, inset]
module layers(w, d, p) for (i = [0:len(p)-2]) hull() {
    translate([0, 0, p[i][0]]) linear_extrude(eps) rr(w, d, p[i][1]);
    translate([0, 0, p[i+1][0] - eps]) linear_extrude(eps) rr(w, d, p[i+1][1]);
}
module feet() difference() {
    for (i = [0:nx-1], j = [0:ny-1]) translate([zx(i) + sx(i)/2, zy(j) + sy(j)/2, 0])
        layers(sx(i) - gap, sy(j) - gap, [[0, 2.95], [0.8, 2.15], [2.6, 2.15], [4.75 + eps, 0]]);
    joint_holes();
    foot_holes();
}

function sum(v, n) = n <= 0 ? 0 : v[n-1] + sum(v, n-1);
// start of compartment i in the inner size L divided by the ratios v
function start(v, L, i) = -L/2 + (L - (len(v)-1)*tp)*sum(v, i)/sum(v, len(v)) + i*tp;

// joined side: the body is extended by 10 mm and cut 0.05 mm before the grid line (the neighbour starts right behind it)
L = join[0]; P = join[1]; F = join[2]; B = join[3];
cut = gap/2 - 0.05;
Wt = W + 10*(L+P); cx = 5*(P-L); Dt = D + 10*(F+B); cy = 5*(B-F);
// inner space between walls / cuts
xa = -W/2 + (L ? -cut : t); xb = W/2 - (P ? -cut : t);
ya = -D/2 + (F ? -cut : t); yb = D/2 - (B ? -cut : t);
Lx = xb - xa; Ly = yb - ya;
depths = [for (x = rows) x[0]];
function px(r, i) = (xa+xb)/2 + start(rows[r][1], Lx, i);
function py(j) = (ya+yb)/2 + start(depths, Ly, j);
axes_y = [for (j = [1:1:len(rows)-1]) py(j) - tp/2];      // dividers that reach the joint
function axes_x(r) = [for (i = [1:1:len(rows[r][1])-1]) px(r, i) - tp/2];

// wedge (vertical bow tie) in the corner at the joint, from the floor to the divider height; 4.6 mm from the outer edge so that it passes under the lip
wo = 4.6; wl = 3.5;
wh = floor((zp - zf)*5)/5 - 0.2;   // one piece per corner
module bowtie(o) polygon([[0, .9+o], [wl+o, 1.8+o], [wl+o, -1.8-o], [0, -.9-o], [-wl-o, -1.8-o], [-wl-o, 1.8+o]]);
module wedge() difference() { bowtie(-jw); for (a = [-1, 1], b = [-1, 1]) translate([a*(wl - jw), b*(1.8 - jw)]) rotate(45) square(.6, center = true); }   // profile of the wedge part
// clip: 1 mm plate in the floor plane, legs go down into the feet of the boxes
cw = 8;
module clip(o, od) {
    translate([-6.4-od, -cw/2-od, zf - 1]) cube([12.8+2*od, cw+2*od, 1 + (od > 0 ? 8 : 0)]);
    for (m = [0, 1]) mirror([m, 0, 0]) translate([3.8-o, -cw/2-o, zf - 3.2 - (o > 0 ? .2 : 0)]) cube([2.6+2*o, cw+2*o, 2.3 + (o > 0 ? .2 : 0)]);
}
// children at every joined side: local x = out of the joint, y = along it; $d = side length, $cells = [start, width] of the grid cells along it, $axes = dividers, $ends = walls at the ends
cells_y = [for (j = [0:ny-1]) [zy(j), sy(j)]];
module sides() {
    if (P) translate([ W/2 + gap/2, 0, 0]) { $d = D; $cells = cells_y; $axes = axes_y; $ends = [!F, !B]; children(); }
    if (L) translate([-W/2 - gap/2, 0, 0]) rotate(180) { $d = D; $cells = [for (c = cells_y) [-c[0] - c[1], c[1]]]; $axes = [for (a = axes_y) -a]; $ends = [!B, !F]; children(); }
    if (B) translate([0, D/2 + gap/2, 0]) rotate(90) { $d = W; $cells = [for (i = [0:nx-1]) [-zx(i) - sx(i), sx(i)]]; $axes = [for (a = axes_x(len(rows)-1)) -a]; $ends = [!P, !L]; children(); }
    if (F) translate([0, -D/2 - gap/2, 0]) rotate(-90) { $d = W; $cells = [for (i = [0:nx-1]) [zx(i), sx(i)]]; $axes = axes_x(0); $ends = [!L, !P]; children(); }
}
module side_ends() for (k = [0, 1]) if ($ends[k]) mirror([0, k, 0]) translate([0, -$d/2, 0]) children();
module joint_holes() sides() {
    side_ends() translate([0, wo, zf]) linear_extrude(H) bowtie(wh > 40 ? jl : jc);
    for (p = $cells, q = p[1] < 36 ? [p[1]/2] : [14, p[1] - 14]) { // 14 mm from the grid lines: clear of corners and of dividers at half cells; one clip in a narrow cell
        y = p[0] + q;
        if (len([for (a = $axes) if (abs(a - y) < cw/2 + tp/2 + .4) 1]) == 0) translate([0, y, 0]) clip(jc, .15);
    }
}

// Batteries: round cells and 9V stand in a straight, evenly spaced grid of holes in a solid block (infill inside, nothing falls between them), coin cells stand on edge in slots.
// [name, width across (diameter), length (coin cells: thickness; 9V: depth), height when stored, kind, floor]
// 18650 and 21700 are counted with the longer protected cells; the CR2032 slot also takes CR2025, CR2016 and CR1632.
// To fit into a 50 mm drawer, AAA has a floor of 2 layers (over the 0.5 mm gaps between the feet) and 9V stands in the feet,
// one per foot at most, because its holes have to keep clear of the grid lines.
BATTERIES = [["AA", 14.5, 14.5, 50.5, "round", zf], ["AAA", 10.5, 10.5, 44.5, "round", 5.2], ["CR2032", 20, 3.2, 20, "coin", zf], ["LR44", 11.6, 5.4, 11.6, "coin", zf],
             ["9V", 26.5, 17.5, 48.5, "block", 1], ["18650", 19, 19, 71, "round", zf], ["21700", 21.7, 21.7, 75, "round", zf]];
bw = 0.9;              // wall between two batteries, 2 lines (calibration knob: more = easier to grab, fewer batteries)
hold = 15;             // how deep a standing battery sits, the rest sticks out for the fingers
function solid(r, i) = !is_undef(rows[r][2]) && is_list(rows[r][2][i]);
function battery(r, i) = is_undef(rows[r][2]) || !is_string(rows[r][2][i]) || rows[r][2][i] == "" ? undef : BATTERIES[search([rows[r][2][i]], BATTERIES)[0]];
function coin(b) = b[4] == "coin";
// all blocks end at one height; a coin cell stands on a raised floor, 55 % of it below the top
function top_z(b) = min(zp, zf + hold);   // top of the block
function floor_z(b) = coin(b) ? max(zf, top_z(b) - b[3]*.55) : b[5];
// a compartment and the ones merged with it towards the back [[row, compartment], ...]; only for filled ones, they are rectangles
function stack(r, i) = let (k = [for (o = open) if (o[0] == r && o[1] == i) o[2]]) concat([[r, i]], len(k) == 0 ? [] : stack(r+1, k[0]));
// free area of a compartment [x0, x1, y0, y1]: clear of the clips and wedges of a joint, 1.5 mm from an outer wall (lip overhang)
function area(r, i) = let (n = len(rows[r][1])-1, m = len(rows)-1, s = stack(r, i), e = r + len(s) - 1, j = 6.6 + (coin(battery(r, i)) ? 0 : bw))
    [max([for (q = s) px(q[0], q[1])]) + (i > 0 ? 0 : L ? j : 1.5), min([for (q = s) px(q[0], q[1]+1)]) - tp - (i < n ? 0 : P ? j : 1.5),
     py(r) + (r > 0 ? 0 : F ? j : 1.5), py(e+1) - tp - (e < m ? 0 : B ? j : 1.5)];
// the part of it above each foot, for holes that go down into the feet (3.4 mm from the grid lines leaves a 1 mm wall): allowed centers of an item of size s along one axis
function feet_x(o, s) = [for (i = [0:nx-1]) let (a = max(o[0], zx(i) + 3.4) + s/2, b = min(o[1], zx(i) + sx(i) - 3.4) - s/2) if (b >= a) [a, b, zx(i) + sx(i)/2]];
function feet_y(o, s) = [for (j = [0:ny-1]) let (a = max(o[2], zy(j) + 3.4) + s/2, b = min(o[3], zy(j) + sy(j) - 3.4) - s/2) if (b >= a) [a, b, zy(j) + sy(j)/2]];
// evenly spaced centers inside these intervals: the most of them, then one in the middle of every foot, then the best centered
function inside(v, c) = len([for (q = v) if (c >= q[0] - eps && c <= q[1] + eps) 1]) > 0;
function run(v, c, p, n = 0) = inside(v, c + n*p) ? run(v, c, p, n+1) : n;
function best(v, i = 0, k = 0) = i == len(v) ? v[k] : best(v, i+1, v[i][0] > v[k][0] ? i : k);
function spaced(v, p0, l, m) = len(v) == 0 ? [] : let (q = best([for (a = v, c = [a[2], (a[0]+a[1])/2, each [a[0]:1:a[1]]], p = [u, u/2, each [p0:1:u]]) if (p >= p0)
        let (n = run(v, c, p)) [n*1000 + (c == a[2] && p == u ? 500 : 0) - abs(c + (n-1)*p/2 - m) - abs(p - l/n)/10, c, p, n]])) [for (i = [0:1:q[3]-1]) q[1] + i*q[2]];
function in_feet(o, w, d, t) = [for (x = spaced(feet_x(o, w), w + bw, o[1]-o[0], (o[0]+o[1])/2), y = spaced(feet_y(o, d), d + bw, o[3]-o[2], (o[2]+o[3])/2)) [x, y, t]];
function fits(l, s, g) = l < s - eps ? 0 : floor((l - s)/(s + g) + eps) + 1;
function longest(v, i = 0, k = 0) = i == len(v) ? v[k] : longest(v, i+1, len(v[i]) > len(v[k]) ? i : k);
// straight grid of w x d items, centered: list of [x, y, turned?]
function straight(lx, ly, w, d, g, h, t) = let (n = fits(lx, w, g), m = fits(ly, d, h))
    [for (i = [0:1:n-1], j = [0:1:m-1]) [(i - (n-1)/2)*(w + g), (j - (m-1)/2)*(d + h), t]];
// pulls a centered layout apart so that the free space is split evenly between the items and the walls
function stretch(v, k, l, s, p) = let (w = len(v) == 0 ? 0 : 2*max([for (q = v) abs(q[k])])) w < eps ? 1 : 1 + max(0, l - s - w)*(w/p)/(w/p + 1)/w;
function spread(v, lx, ly, w, d, px, py) = let (a = stretch(v, 0, lx, w, px), b = stretch(v, 1, ly, d, py)) [for (q = v) [q[0]*a, q[1]*b, q[2]]];
// the evenly spaced layout of battery b in the area o; coin cells queue along the longer side when they fit
function grid(lx, ly, w, d, gx, gy, t) = spread(straight(lx, ly, w, d, gx, gy, t), lx, ly, w, d, w + gx, d + gy);
function layout(b, o) = let (lx = o[1]-o[0], ly = o[3]-o[2], w = b[1]+bc, d = b[2]+bc,
        v = coin(b) ? let (f = grid(lx, ly, w, d, 3, bw, false), s = grid(lx, ly, d, w, bw, 3, true)) (lx >= ly ? len(s) > 0 : len(f) == 0) ? s : f
            : b[4] == "block" ? longest([grid(lx, ly, w, d, bw, bw, false), grid(lx, ly, d, w, bw, bw, true)])
            : grid(lx, ly, w, d, bw, bw, false))
    [for (q = v) [q[0] + (o[0]+o[1])/2, q[1] + (o[2]+o[3])/2, q[2]]];
function spots(r, i) = let (b = battery(r, i), o = area(r, i), w = b[1]+bc, d = b[2]+bc)
    b[5] < 4 ? longest([in_feet(o, w, d, false), in_feet(o, d, w, true)]) : layout(b, o);
module at_spots(r, i) for (q = spots(r, i)) translate([q[0], q[1], 0]) rotate(q[2] ? 90 : 0) children();
module outline(b, c) if (b[4] == "round") circle(d = b[1]+c, $fn = fn); else square([b[1]+c, b[2]+c], center = true);
// battery with the total clearance c, its bottom on the floor
module cell(b, c) translate([0, 0, floor_z(b)]) if (coin(b)) translate([0, 0, (b[1]+c)/2]) rotate([90, 0, 0]) cylinder(d = b[1]+c, h = b[2]+c, center = true, $fn = fn);
    else linear_extrude(b[3]) outline(b, c);
// solid block in a compartment (and the ones merged with it) up to the walls; at a joint it ends earlier
module block(r, i, top) { o = area(r, i); s = stack(r, i); w = coin(battery(r, i)) ? 0 : bw;
    for (k = [0:len(s)-1]) let (q = s[k][0], c = s[k][1],
        ax = c == 0 && L ? o[0] - w : px(q, c) - .5, bx = c == len(rows[q][1])-1 && P ? o[1] + w : px(q, c+1) - tp + .5,
        ay = k > 0 ? py(q) - tp - .5 : q == 0 && F ? o[2] - w : py(q) - .5, by = q == len(rows)-1 && B ? o[3] + w : py(q+1) - tp + .5)
        translate([ax, ay, zf - eps]) cube([bx - ax, by - ay, top - zf + eps]);
}
module cradle(r, i) { b = battery(r, i);
    difference() {
        block(r, i, top_z(b));
        at_spots(r, i) if (coin(b)) hull() { cell(b, bc); translate([0, 0, b[3]]) cell(b, bc); }   // open upwards, the battery lifts straight out
            else { cell(b, bc); translate([0, 0, top_z(b) - .4]) linear_extrude(.41, scale = 1 + .8/b[1]) outline(b, bc); }
    }
}
// hole of a solid block, a = [shape, x, y, width, length, ...]; circle and hexagon (across flats) use the width only
module hole(a) { w = a[3]; d = a[4];
    if (a[0] == "circle") circle(d = w, $fn = fn);
    else if (a[0] == "ellipse") scale([w, d]) circle(d = 1, $fn = fn);
    else if (a[0] == "rect") square([w, d], center = true);
    else if (a[0] == "hex") circle(d = w/cos(30), $fn = 6);
    else hull() for (m = [-1, 1]) translate(w > d ? [m*(w-d)/2, 0] : [0, m*(d-w)/2]) circle(d = min(w, d), $fn = fn);
}
module holes(r, i) { o = area(r, i); v = rows[r][2][i];
    difference() {
        block(r, i, zp);
        if (len(v) > 0) intersection() {                  // a hole never reaches a wall or a joint
            translate([o[0], o[2], 0]) cube([o[1] - o[0], o[3] - o[2], H]);
            for (a = v) translate([o[0] + a[1], o[2] + a[2], 0]) rotate(a[6]) {
                translate([0, 0, max(zf, zp - a[5])]) linear_extrude(H) hole(a);
                translate([0, 0, zp - .4]) linear_extrude(.41, scale = [1 + .8/a[3], 1 + .8/(a[0] == "circle" || a[0] == "hex" ? a[3] : a[4])]) hole(a);
            }
        }
    }
}
// removed parts of the divider in front of row j, d = how far behind the divider, only = one compartment of the row
module gaps(j, d, only = -1) for (o = open) if (o[0] == j-1 && (only < 0 || o[2] == only)) let (x0 = max(px(j-1, o[1]), px(j, o[2])), x1 = min(px(j-1, o[1]+1), px(j, o[2]+1)) - tp)
    translate([x0, py(j) - tp - 1, 0]) cube([x1 - x0, tp + 1 + d, H]);
module each_battery() for (r = [0:len(rows)-1], i = [0:len(rows[r][1])-1]) if (!is_undef(battery(r, i))) { $r = r; $i = i; $b = battery(r, i); children(); }
module foot_holes() each_battery() if ($b[5] < zf) at_spots($r, $i) cell($b, bc);
module all_cells() each_battery() at_spots($r, $i) cell($b, 0);
// report for the generator: row, compartment, battery, count, lowest box height, top of the batteries above the drawer floor in mm
// a coin cell slot has to end below the dividers, standing batteries need 10 mm of hold
each_battery() echo(str("BATTERY ", $r, " ", $i, " ", $b[0], " ", len(spots($r, $i)), " ",
    ceil((coin($b) ? zf + $b[3]*.55 + 1 : floor_z($b) + 11)/7), " ", floor_z($b) + $b[3]));

// Hand openings, open upwards: [r, i, k, depth in %, width in %]
cr = 3;                                          // rounding of the upper corners
function cut_z(v) = zp - (zp - zf)*v[3]/100;
function cut_x(v) = let (f = v[0] < 0, a = f ? px(0, v[2]) : max(px(v[0], v[1]), px(v[0]+1, v[2])), b = (f ? px(0, v[2]+1) : min(px(v[0], v[1]+1), px(v[0]+1, v[2]+1))) - tp,
        l = a + 4 + cr + (f && v[2] == 0 && L ? 5 : 0), h = b - 4 - cr - (f && v[2] == len(rows[0][1])-1 && P ? 5 : 0),   // clear of the box corners and of the wedge posts
        w = min(h - l, max(14, (h - l)*v[4]/100))) [(l + h - w)/2, (l + h + w)/2];
module cut_shape(v) { x = cut_x(v); z = cut_z(v); zt = v[0] < 0 ? H + lip : zp; c = min(cr, (zt - z)/2); q = min(8, (zt - z)/2, (x[1] - x[0])/2 - eps);
    hull() { for (a = [x[0] + q, x[1] - q]) translate([a, z + q]) circle(r = q); translate([x[0], zt - eps]) square([x[1] - x[0], 20]); }
    for (m = [0, 1]) translate([x[m], zt - c]) mirror([1 - m, 0]) difference() { translate([-eps, 0]) square([c + eps, 20]); translate([c, 0]) circle(r = c); }
}
module cut_outs() for (v = cuts) let (f = v[0] < 0, y = f ? ya : py(v[0]+1), d = filled(v[0]+1, v[2]) ? eps : max(sc, 1) + 1) {
    across_y(f ? -D/2 - 1 : y - tp - eps, y + d) cut_shape(v);
    if (f) intersection() { across_y(-D/2 - 1, y + 2) cut_shape(v); translate([-W, -D, H - 1.5]) cube([2*W, 2*D, 20]); }   // the overhang of the lip in front of a filling
}

// Label cards 36 x 12 x 0.8 slide into a 1.1 mm slot at the back of a compartment: onto a ledge (45 degrees underneath, read from above, the card goes in from the front)
// or, with stand, into an upright pocket (read from the front, the card goes in from above). A hand opening in the wall behind moves them below it.
ls = 36.5;                                       // slot width
function last(r) = r == len(rows) - 1;
function lx0(r, i) = px(r, i) + (i == 0 && L ? 5 : 0);            // clear of the wedge posts
function lx1(r, i) = px(r, i+1) - tp - (i == len(rows[r][1])-1 && P ? 5 : 0);
function lx(r, i) = (lx0(r, i) + lx1(r, i))/2;
function lb(r, i) = let (w = lx1(r, i) - lx0(r, i)) w < 43 ? w + 2*eps : 39;   // up to the walls when they are near
function lt(r, i) = min([zp, for (v = cuts) if (v[0] == r && v[1] == i) cut_z(v)]);
function lw(r) = last(r) ? yb : py(r+1) - tp;    // the wall behind
function ly(r) = last(r) ? D/2 - 2.7 : lw(r);    // back of the slot, in front of the lip overhang
function lh(r) = (stand ? 13.2 + 1.9 : 2.9 + 12.4) + lw(r) - ly(r);   // height at the wall
module box_at(x, w, y0, y1, z0, z1) translate([x - w/2, y0, z0]) cube([w, y1 - y0, z1 - z0]);
module label_boss() for (l = labels) let (r = l[0], x = lx(r, l[1]), w = lb(r, l[1]), y = ly(r), z = lt(r, l[1]), d = stand ? 1.9 : 12.4, e = stand ? 13.2 : 2.9)
    intersection() {
        across_x(x - w/2, x + w/2) polygon([[lw(r) + eps, z], [y - d, z], [y - d, z - e], [lw(r) + eps, z - lh(r) - eps]]);
        box_at(x, w + 1, -D, D, zf - eps, H);
    }
module label_slots() for (l = labels) let (r = l[0], x = lx(r, l[1]), y = ly(r), z = lt(r, l[1]))
    if (stand) { box_at(x, ls, y - 1.1, y, z - 12.2, z + 20); box_at(x, 32, y - 3, y - 1.1 + eps, z - 11.2, z + 20); }
    else { box_at(x, ls, y - 14, y, z - 1.9, z - .8); box_at(x, 32, y - 14, y, z - .8 - eps, z + eps); }
// parts of a wall without honeycomb holes [x from, to, everything above z]: wall behind compartment i of row r, in front of k of the next one
function solid_at(r, i, k) = concat([for (l = labels) if (l[0] == r && l[1] == i) [lx(r, i) - lb(r, i)/2, lx(r, i) + lb(r, i)/2, lt(r, i) - lh(r)]],
    [for (v = cuts) if (v[0] == r && v[1] == i && v[2] == k) let (x = cut_x(v)) [x[0], x[1], cut_z(v)]]);
module hollow() union() { difference() {
    translate([cx, cy, 0]) layers(Wt, Dt, [[zf, t], [H - (2.6 - t), t], [H, 2.6]]);
    for (j = [0:len(rows)-1]) {
        y0 = py(j); y1 = py(j+1) - tp;
        dx = rows[j][1];
        if (j > 0) difference() {
            translate([-Wt, y0 - tp, 0]) cube([2*Wt, tp, zp]);
            gaps(j, 1);
        }
        if (len(dx) > 1) for (i = [1:len(dx)-1])
            translate([px(j, i) - tp, y0 - tp, 0]) cube([tp, y1 - y0 + 2*tp, zp]);
        for (i = [0:len(dx)-1]) if (!is_undef(battery(j, i))) cradle(j, i);
        else if (solid(j, i)) holes(j, i);
        else if (sc > 0 && !(j == 0 && F)) difference() {
            translate([px(j, i) - tp, y0 - eps, zf - eps]) difference() {
                w = px(j, i+1) - px(j, i) + tp;
                cube([w, sc, sc]);
                translate([-1, sc, sc]) rotate([0, 90, 0]) cylinder(r = sc, h = w + 2, $fn = fn);
            }
            if (j > 0) gaps(j, sc + 1, i);                // no scoop where the divider is missing
        }
    }
    sides() side_ends() translate([-5, 0, 0]) cube([6, wo + 3, zp]);   // post for the wedge
    label_boss();
}
}
// Honeycomb: whole hexagons only, pointed top so that there are no flat ceilings; [opening across flats, web] grows with the height
hs = height < 6 ? [4, 2] : height < 12 ? [10, 3] : height < 18 ? [18, 4] : [25, 4];   // large holes print faster
hz0 = zf + (sc > 0 ? sc + 2 : 3); hz1 = zp - 3;          // solid above the floor and the scoop, and below the lip
module honey(u0, u1, no = []) { s = min(hs[0], u1 - u0, (hz1 - hz0)*sqrt(3)/2); // smaller in a narrow wall, rather than none
    r = s/sqrt(3); p = s + hs[1]; q = p*sqrt(3)/2;
    n = s < 4 ? 0 : floor((u1 - u0 - s)/p + 0.001) + 1; m = s < 4 ? 0 : floor((hz1 - hz0 - 2*r)/q + 0.001) + 1;
    for (j = [0:1:m-1], i = [0:1:n - 1 - (j % 2)]) let (x = (u0 + u1)/2 + (i - (n - 1 - (j % 2))/2)*p, z = (hz0 + hz1)/2 + (j - (m - 1)/2)*q)
        if (len([for (a = no) if (x + s/2 + 3 > a[0] && x - s/2 - 3 < a[1] && z + r + 3 > a[2]) 1]) == 0) translate([x, z]) rotate(30) circle(r = r, $fn = 6);
}
module across_y(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();   // wall in the xz plane
module across_x(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();  // wall in the yz plane
// a filled compartment (and those merged into it) keeps its walls
function full(r, i) = solid(r, i) || !is_undef(battery(r, i));
function filled(r, i) = len([for (q = [0:r], c = [0:len(rows[q][1])-1]) if (full(q, c)) for (s = stack(q, c)) if (s[0] == r && s[1] == i) 1]) > 0;
module hex_cuts() if (len(hex) > 0) {
    m = len(rows) - 1;
    for (side = [0, 1]) if (hex[0][side] && !join[side]) for (j = [0:m]) if (!filled(j, side*(len(rows[j][1])-1)))
        across_x(side ? xb - eps : -W/2 - 1, side ? W/2 + 1 : xa + eps) honey(max(py(j) + 2, ya + (F ? 9 : 4)), min(py(j+1) - tp - 2, yb - (B ? 9 : 4)));
    for (side = [0, 1]) if (hex[0][2 + side] && !join[2 + side]) let (j = side*m) for (i = [0:len(rows[j][1])-1]) if (!filled(j, i))
        across_y(side ? yb - eps : -D/2 - 1, side ? D/2 + 1 : ya + eps) honey(max(px(j, i) + 2, xa + (L ? 9 : 4)), min(px(j, i+1) - tp - 2, xb - (P ? 9 : 4)), side ? solid_at(m, i, -1) : solid_at(-1, 0, i));
    for (v = hex[1]) if (!filled(v[0], v[1]-1) && !filled(v[0], v[1]))
        across_x(px(v[0], v[1]) - tp - eps, px(v[0], v[1]) + eps) honey(max(py(v[0]) + 2, ya + 4), min(py(v[0]+1) - tp - 2, yb - 4));
    for (v = hex[2]) if (!filled(v[0], v[1]) && !filled(v[0]+1, v[2]))
        across_y(py(v[0]+1) - tp - eps, py(v[0]+1) + eps) honey(max(px(v[0], v[1]), px(v[0]+1, v[2])) + 2, min(px(v[0], v[1]+1), px(v[0]+1, v[2]+1)) - tp - 2, solid_at(v[0], v[1], v[2]));
}
module box() {
    feet();
    difference() {
        intersection() {
            translate([cx, cy, 4.75]) linear_extrude(H + lip - 4.75) rr(Wt, Dt, 0);
            translate([-W/2 - (L ? cut : 1), -D/2 - (F ? cut : 1), 0])
                cube([W + (L ? cut : 1) + (P ? cut : 1), D + (F ? cut : 1) + (B ? cut : 1), H + 10]);
        }
        hollow();
        translate([cx, cy, 0]) layers(Wt, Dt, [[H - eps, 2.6], [H + 0.7, 1.9], [H + 2.5, 1.9], [H + 4.4, 0]]);
        joint_holes();
        foot_holes();
        hex_cuts();
        cut_outs();
        label_slots();
    }
}
module body() intersection() { box(); translate([-W, -D, 0]) cube([2*W, 2*D, H]); }
module rim() intersection() { box(); translate([-W, -D, H]) cube([2*W, 2*D, 10]); }
if (len(preview) == 2) { color(preview[0]) body(); color(preview[1]) rim(); color("#5aa9e6") all_cells(); }
else if (part == "body") body();
else if (part == "lip") rim();
else if (part == "cells") all_cells();
else if (part == "clip") translate([0, 0, zf]) rotate([180, 0, 0]) clip(0, 0);   // plate down on the bed
else if (part == "wedge") rotate([0, 90, 0]) {   // lying, edges broken against the elephant foot, the tapered end goes in first
    linear_extrude(wh - 2.5) wedge();
    translate([0, 0, wh - 2.5 - eps]) linear_extrude(2.5 + eps, scale = 0.8) wedge();
}
else box();
