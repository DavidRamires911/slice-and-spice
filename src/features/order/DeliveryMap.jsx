import { useEffect, useMemo } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { RESTAURANT } from "../../data/restaurant";
import { pointAlong } from "../../utils/geo";
import { MAP_TILES } from "../../utils/mapTiles";
import { useT } from "../../i18n/LanguageContext";

// Line icons (same style as the rest of the UI), drawn in cream on the pin.
const svgIcon = (paths) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#FDF9F2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const HOUSE = svgIcon(
  '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
);
const SCOOTER = svgIcon(
  '<circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/><path d="M8 17.5h7l3-7h-3"/><path d="M15 5h2l1.5 5.5"/><path d="M4 13h6l2 4.5"/>',
);

function pin(content, bg, extra = "") {
  return L.divIcon({
    className: "map-pin",
    html: `<div class="relative grid h-11 w-11 place-items-center">
      ${extra}
      <div class="relative grid h-10 w-10 place-items-center rounded-full border-[3px] border-[#FDF9F2] shadow-lg" style="background:${bg}">${content}</div>
    </div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  });
}

const restaurantIcon = L.divIcon({
  className: "map-pin",
  html: `<img src="/favicon.svg" alt="" class="h-12 w-12 drop-shadow-lg" />`,
  iconSize: [48, 48],
  iconAnchor: [24, 24],
  popupAnchor: [0, -24],
});
const homeIcon = pin(HOUSE, "#6E7B3B");
const driverIcon = pin(
  SCOOTER,
  "#2A241E",
  '<span class="absolute inset-0 animate-pulse_ring rounded-full bg-[#C4552F]"></span>',
);

function FitBounds({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords.length > 1) map.fitBounds(coords, { padding: [50, 50] });
  }, [map, coords]);
  return null;
}

// Leaflet measures its container on mount; re-measure once the layout has settled.
function MiniMapResize() {
  const map = useMap();
  useEffect(() => {
    const id = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(id);
  }, [map]);
  return null;
}

function DeliveryMap({ order, driverProgress, status }) {
  const { t } = useT();
  const route = useMemo(
    () =>
      order.route?.length
        ? order.route
        : [
            [RESTAURANT.position.lat, RESTAURANT.position.lng],
            [order.position.lat, order.position.lng],
          ],
    [order.route, order.position],
  );

  const driver = pointAlong(route, driverProgress);
  const travelled = route
    .slice(0, driver.index)
    .concat([[driver.lat, driver.lng]]);
  const remaining = [[driver.lat, driver.lng], ...route.slice(driver.index)];
  const onTheWay = status === "delivering";

  return (
    <MapContainer
      center={[RESTAURANT.position.lat, RESTAURANT.position.lng]}
      zoom={14}
      scrollWheelZoom={false}
      className="rustic-map h-full w-full"
    >
      <TileLayer {...MAP_TILES} />
      <FitBounds coords={route} />
      <MiniMapResize />

      <Polyline
        positions={remaining}
        pathOptions={{
          color: "#2A241E",
          weight: 4,
          opacity: 0.55,
          dashArray: "6 10",
        }}
      />
      {driverProgress > 0 && (
        <Polyline
          positions={travelled}
          pathOptions={{ color: "#C4552F", weight: 5, opacity: 0.9 }}
        />
      )}

      <Marker
        position={[RESTAURANT.position.lat, RESTAURANT.position.lng]}
        icon={restaurantIcon}
      >
        <Popup>
          <strong>Slice & Spice</strong>
          <br />
          {RESTAURANT.street}, {RESTAURANT.city}
        </Popup>
      </Marker>

      <Marker
        position={[order.position.lat, order.position.lng]}
        icon={homeIcon}
      >
        <Popup>
          <strong>{t("track.yourPlace")}</strong>
          <br />
          {order.address?.street}
        </Popup>
      </Marker>

      {onTheWay && (
        <Marker
          position={[driver.lat, driver.lng]}
          icon={driverIcon}
          zIndexOffset={1000}
        />
      )}
    </MapContainer>
  );
}

export default DeliveryMap;
