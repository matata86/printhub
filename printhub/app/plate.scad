// Gridfinity baseplate piece for a shelf (no bottom), and the "bone" connector that holds two pieces together from below.
// Example: openscad -o a.stl -D 'cols=[42,42,42]' -D 'rows=[42,42]' plate.scad
cols = [42, 42];       // widths of the columns left to right in mm; a narrow one is less than 42
rows = [42, 42];       // depths of the rows front to back
edge = [0, 0, 0, 0];   // solid strip [left, right, front, back] in mm, what is left of the shelf
pockets = [0, 0, 0, 0];// sides [left, right, front, back] with another piece: connector pockets
mount = "";            // "screws" (countersunk Ø3 wood screws) / "magnets" (under the plate, for a metal shelf), in the grid nodes
part = "plate";        // "plate" / "bone"

h = 4.65;              // height of the profile (verified print)
sp_L = 20; sp_d = 3; sp_n = 1.6; sp_t = 1.8;  // connector: length, lobe, neck, thickness
sp_vule = 0.15;        // clearance of the pocket per side
spojka_v = 0.15;       // connector oversize per side (calibration knob)
magnet_d = 6.2; magnet_h = 2.2;   // for a 6 x 2 magnet (calibration knobs)
screw_d = 3.4; screw_head = 6.2;  // Ø3 countersunk wood screw, head up to 6 mm (calibration knobs)
$fn = 40; e = 0.01;

function sum(v, n) = n <= 0 ? 0 : v[n-1] + sum(v, n-1);
W = edge[0] + sum(cols, len(cols)) + edge[1];
D = edge[2] + sum(rows, len(rows)) + edge[3];
function xs(i) = edge[0] + sum(cols, i);   // boundary left of column i
function ys(j) = edge[2] + sum(rows, j);

module rsq(x, y, r) offset(r) square([x - 2*r, y - 2*r], center = true);
// cut of one cell w x d, the standard Gridfinity baseplate profile; a narrow cell keeps the same wall
module cell(w, d) {
    a = 42 - w; b = 42 - d;
    hull() {
        translate([0, 0, -e])  linear_extrude(e) rsq(36.3 - a, 36.3 - b, 1.15);
        translate([0, 0, 0.7]) linear_extrude(e) rsq(37.7 - a, 37.7 - b, 1.85);
    }
    hull() {
        translate([0, 0, 0.7]) linear_extrude(1.8 + e) rsq(37.7 - a, 37.7 - b, 1.85);
        translate([0, 0, h])   linear_extrude(1)       rsq(w, d, 4);
    }
}
module bone(v) {
    for (s = [-1, 1]) translate([s*(sp_L - sp_d)/2, 0]) circle(d = sp_d + 2*v);
    square([sp_L - sp_d, sp_n + 2*v], center = true);
}
module pocket(x, y, a) translate([x, y, -e]) rotate(a) linear_extrude(sp_t + 0.2 + e) bone(sp_vule);
// the four corner nodes of the piece (a piece one cell wide or deep has none)
function ends(n) = n < 2 ? [] : n == 2 ? [1] : [1, n-1];
module mounts() for (i = ends(len(cols)), j = ends(len(rows))) translate([xs(i), ys(j), 0]) {
    if (mount == "magnets") translate([0, 0, -e]) cylinder(d = magnet_d, h = magnet_h + e);
    if (mount == "screws") {
        top = 2.5; sink = (screw_head - screw_d)/2;
        translate([0, 0, -e]) cylinder(d = screw_d, h = top - sink + 2*e);
        translate([0, 0, top - sink]) cylinder(d1 = screw_d, d2 = screw_head, h = sink + e);
        translate([0, 0, top]) cylinder(d = screw_head, h = h);
    }
}
module plate() difference() {
    cube([W, D, h]);
    for (i = [0:len(cols)-1], j = [0:len(rows)-1]) translate([xs(i) + cols[i]/2, ys(j) + rows[j]/2, 0]) cell(cols[i], rows[j]);
    // at every other cell boundary of a seam, the same on both pieces
    if (len(rows) > 1) for (k = [1:2:len(rows)-1]) {
        if (pockets[0]) pocket(0, ys(k), 0);
        if (pockets[1]) pocket(W, ys(k), 0);
    }
    if (len(cols) > 1) for (k = [1:2:len(cols)-1]) {
        if (pockets[2]) pocket(xs(k), 0, 90);
        if (pockets[3]) pocket(xs(k), D, 90);
    }
    mounts();
}
if (part == "plate") plate();
if (part == "bone") linear_extrude(sp_t) bone(spojka_v);
