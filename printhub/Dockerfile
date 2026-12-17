# Plain Python image (no HA base): the add-on needs aiohttp, Pillow + DejaVu for the widget card; options come from /data/options.json.
FROM python:3.12-alpine
RUN apk add --no-cache font-dejavu nodejs && pip install --no-cache-dir aiohttp pillow tzdata
# OpenSCAD (GPL-2.0, https://github.com/openscad/openscad) as WebAssembly for Node draws the Gridfinity boxes; Alpine has no current native build.
# A snapshot: when the URL is gone, take a newer OpenSCAD-*-WebAssembly-node.zip, update both values and run the tests with P2ST_OPENSCAD.
ARG OPENSCAD=2026.12.14
ARG OPENSCAD_SHA256=0fdcb45357bc03fce236b40bfe0315c61b266ef6ef29041593e3ac808573bcfe
RUN mkdir -p /opt/p2st && wget -qO /tmp/o.zip "https://files.openscad.org/snapshots/OpenSCAD-${OPENSCAD}-WebAssembly-node.zip" \
  && echo "${OPENSCAD_SHA256}  /tmp/o.zip" | sha256sum -c - && unzip -q /tmp/o.zip openscad.js -d /opt/p2st && rm /tmp/o.zip
COPY app /opt/p2st/app
COPY web /opt/p2st/web
COPY run.sh /run.sh
RUN chmod +x /run.sh
WORKDIR /opt/p2st
CMD ["/run.sh"]
