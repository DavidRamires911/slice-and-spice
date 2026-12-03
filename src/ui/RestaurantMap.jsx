import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import { RESTAURANT } from "../data/restaurant";
import { MAP_TILES } from "../utils/mapTiles";

const icon = L.divIcon({
  className: "map-pin",
  html: `<img src="/favicon.svg" alt="" class="h-14 w-14 drop-shadow-xl" />`,
  iconSize: [56, 56],
  iconAnchor: [28, 28],
});

function RestaurantMap() {
  const pos = [RESTAURANT.position.lat, RESTAURANT.position.lng];
  return (
    <MapContainer
      center={pos}
      zoom={16}
      scrollWheelZoom={false}
      className="rustic-map h-full w-full"
    >
      <TileLayer {...MAP_TILES} />
      <Marker position={pos} icon={icon}>
        <Popup>
          <strong>Slice & Spice</strong>
          <br />
          {RESTAURANT.street}, {RESTAURANT.postcode} {RESTAURANT.city}
        </Popup>
      </Marker>
    </MapContainer>
  );
}

export default RestaurantMap;
