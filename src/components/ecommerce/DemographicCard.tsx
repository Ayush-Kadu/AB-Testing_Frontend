import { useEffect, useState } from "react";
import apiCall from "../../utils/apiInterceptor";
import CountryMap from "./CountryMap";

export default function DemographicCard() {
  const [cities, setCities] = useState<any[]>([]);
  const [totalCustomers, setTotalCustomers] = useState<number>(0);

  useEffect(() => {
    async function fetchCities() {
      try {
        const response: any = await apiCall.get(`/dashboard/getvisitorlocation`);
        if (response.success && Array.isArray(response.data)) {
          setCities(response.data);
          const total = response.data.reduce((sum: number, city: any) => sum + city.total, 0);
          setTotalCustomers(total);
        }
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    }

    fetchCities();
  }, []);

  return (
    <>
      {/* Map section at the top */}
      <div className="px-4 py-6 my-6 overflow-hidden border border-gray-200 rounded-2xl dark:border-gray-800 sm:px-6">
        <div
          id="mapOne"
          className="mapOne map-btn -mx-4 -my-6 h-[212px] w-[252px] 2xsm:w-[307px] xsm:w-[358px] sm:-mx-6 md:w-[668px] lg:w-[634px] xl:w-[393px] 2xl:w-[554px]"
        >
          <CountryMap />
        </div>
      </div>

      {/* List of cities */}
      {cities.map((city: any, index: number) => {
        const percentage = totalCustomers
          ? Math.round((city.total / totalCustomers) * 100)
          : 0;
        return (
          <div
            key={index}
            className="flex items-center justify-between mt-4"
          >
            <div className="flex items-center gap-3">
              {/* <div className="items-center w-full rounded-full max-w-8">
                <img src={`./images/country/country-${index + 1}.svg`} alt={city.city} />
              </div> */}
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
