// OpenStreetMap's standard tiles: free, no API key. Fine for a small site;
// a busy production site should use a tile provider (see OSM's tile usage policy).
export const MAP_TILES = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};
