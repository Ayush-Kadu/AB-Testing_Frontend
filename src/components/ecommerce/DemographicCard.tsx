import { useEffect, useState } from "react";
import apiCall from "../../utils/apiInterceptor";
import CountryMap from "./CountryMap";
import { getLatLngForCity } from "../../utils/geocodeCity";
import MoreDotIcon from "@mui/icons-material/MoreVert";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";

interface City {
  city: string;
  total: number;
  latLng?: [number, number];
}

export default function DemographicCard() {
  const [cities, setCities] = useState<City[]>([]);
  const [totalCustomers, setTotalCustomers] = useState<number>(0);
  const [markers, setMarkers] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [showAllCities, setShowAllCities] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasData, setHasData] = useState(true);

  useEffect(() => {
    async function fetchCities() {
      setLoading(true);
      try {
        const response: any = await apiCall.get(`/dashboard/getvisitorlocation`);

        if (response.success && Array.isArray(response.data) && response.data.length > 0) {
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

          if (citiesWithCoords.length === 0) {
            setHasData(false);
          } else {
            setCities(citiesWithCoords);
            setHasData(true);

            const total = citiesWithCoords.reduce((sum, city) => sum + city.total, 0);
            setTotalCustomers(total);

            const markerList = citiesWithCoords.map(city => ({
              latLng: city.latLng,
              name: `${city.city} (${city.total} visitors)`,
            }));
            setMarkers(markerList);
          }
        } else {
          setHasData(false);
        }
      } catch (error) {
        console.error("Error fetching cities:", error);
        setHasData(false);
      } finally {
        setLoading(false);
      }
    }

    fetchCities();
  }, []);

  const toggleDropdown = () => setIsOpen(prev => !prev);
  const closeDropdown = () => setIsOpen(false);

  return (
    <>
      {/* Map Box with Dropdown */}
      <div className="relative px-2 py-3 my-3 overflow-hidden border border-gray-200 rounded-2xl dark:border-gray-800 sm:px-6">
        {/* Dropdown icon (top-right corner) */}
        <div className="absolute top-3 right-4 z-10">
          <div className="relative inline-block">
            <button className="dropdown-toggle" onClick={toggleDropdown}>
              <MoreDotIcon className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 size-6" />
            </button>
            <Dropdown isOpen={isOpen} onClose={closeDropdown} className="w-40 p-2">
              <DropdownItem
                onItemClick={() => {
                  setShowAllCities(prev => !prev);
                  closeDropdown();
                }}
                className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
              >
                {showAllCities ? "View Less" : "View More"}
              </DropdownItem>
            </Dropdown>
          </div>
        </div>

        {/* Map or Loading or No Data */}
        <div id="mapOne" className="h-[200px] flex items-center justify-center">
          {loading ? (
            <span className="text-gray-500 dark:text-gray-400 text-sm">Loading map data...</span>
          ) : (
            <CountryMap markers={markers} />
          )}
        </div>
      </div>

      {/* City List */}
      {!loading && hasData ? (
        (showAllCities ? cities : cities.slice(0, 3)).map((city, index) => {
          const percentage = totalCustomers
            ? Math.round((city.total / totalCustomers) * 100)
            : 0;

          return (
            <div key={index} className="flex items-center justify-between mt-4 px-4">
              <div className="flex items-center gap-3">
                <div>
                  <p className="font-semibold text-gray-800 text-theme-sm dark:text-white/90">
                    {city.city}
                  </p>
                  <span className="block text-gray-500 text-theme-xs dark:text-gray-400">
                    {city.total} Visitors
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
        })
      ) : !loading && !hasData ? (
        <p className="mt-4 text-center text-gray-500 dark:text-gray-400">
          No city data available.
        </p>
      ) : null}
    </>
  );
}
