import { useEffect, useState } from "react";
import apiCall from "../../utils/apiInterceptor";
import CountryMap from "./CountryMap";
import { getLatLngForCity } from "../../utils/geocodeCity";

interface City {
  city: string;
  total: number;
  latLng?: [number, number];
}

export default function DemographicCard() {
  const [cities, setCities] = useState<City[]>([]);
  const [totalCustomers, setTotalCustomers] = useState<number>(0);
  const [markers, setMarkers] = useState<any[]>([]);

  useEffect(() => {
    async function fetchCities() {
      try {
        const response: any = await apiCall.get(`/dashboard/getvisitorlocation`);
        if (response.success && Array.isArray(response.data)) {
          const citiesWithCoords: City[] = [];

          for (const city of response.data) {
            const coords = await getLatLngForCity(city.city);
            if (coords) {
              citiesWithCoords.push({
                ...city,
                latLng: [coords.lat, coords.lng],
              });
            }
          }

          setCities(citiesWithCoords);

          const total = citiesWithCoords.reduce((sum, city) => sum + city.total, 0);
          setTotalCustomers(total);

          const markerList = citiesWithCoords.map(city => ({
            latLng: city.latLng,
            name: `${city.city} (${city.total} customers)`,
          }));
          setMarkers(markerList);
        }
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    }

    fetchCities();
  }, []);

  return (
    <>
      {/* Map section */}
      <div className="px-2 py-3 my-3 overflow-hidden border border-gray-200 rounded-2xl dark:border-gray-800 sm:px-6">
        <div id="mapOne">
          <CountryMap markers={markers} />
        </div>
      </div>

      {/* City list */}
      {cities.map((city, index) => {
        const percentage = totalCustomers
          ? Math.round((city.total / totalCustomers) * 100)
          : 0;

        return (
          <div key={index} className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-3">
              <div>
                <p className="font-semibold text-gray-800 text-theme-sm dark:text-white/90">
                  {city.city}
                </p>
                <span className="block text-gray-500 text-theme-xs dark:text-gray-400">
                  {city.total} Customers
                </span>
              </div>
            </div>
            <div className="flex w-full max-w-[140px] items-center gap-3">
              <div className="relative block h-2 w-full max-w-[100px] rounded-sm bg-gray-200 dark:bg-gray-800">
                <div
                  className="absolute left-0 top-0 flex h-full items-center justify-center rounded-sm bg-brand-500 text-xs font-medium text-white"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
              <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                {percentage}%
              </p>
            </div>
          </div>
        );
      })}
    </>
  );
}
