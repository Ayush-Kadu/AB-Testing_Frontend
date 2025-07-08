import { VectorMap } from "@react-jvectormap/core";
import { worldMill } from "@react-jvectormap/world";

interface Marker {
  latLng: [number, number];
  name: string;
}

interface CountryMapProps {
  mapColor?: string;
  markers?: Marker[];
}

const CountryMap: React.FC<CountryMapProps> = ({ mapColor = "#D0D5DD", markers = [], }) => {
  const mapKey = JSON.stringify(markers);

  return (
    <div style={{ width: "100%", height: "200px" }}>
      <VectorMap
        key={mapKey}
        map={worldMill}
        backgroundColor="transparent"
        markers={markers}
        markerStyle={{
          initial: {
            fill: "#465FFF",
            stroke: "#000",
            r: 5,
          } as any,
        }}
        regionStyle={{
          initial: {
            fill: mapColor,
          },
          hover: {
            fill: "#465FFF",
          },
        }}
        zoomOnScroll={true}
      // focusOn={{
      //   x: 0.75,
      //   y: 0.55,
      //   scale: 4,
      //   animate: true,
      // }}
      />
    </div>
  );
};

export default CountryMap;
