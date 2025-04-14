import { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import apiCall from "../../utils/apiInterceptor";

export default function MonthlyTarget() {
  const [deviceSeries, setDeviceSeries] = useState<number[]>([]);
  const [deviceLabels, setDeviceLabels] = useState<string[]>([]);
  const [isNoData, setIsNoData] = useState<boolean>(false);

  const deviceOptions: ApexOptions = {
    chart: {
      type: "pie",
    },
    labels: deviceLabels,
    colors: isNoData ? ["#E5E7EB"] : ["#008236", "#3B82F6", "#FF5733"],
    legend: {
      position: "bottom",
      fontSize: "14px",
      labels: {
        colors: "#6B7280",
      },
    },
    dataLabels: {
      enabled: !isNoData,
      style: {
        fontSize: "14px",
        fontWeight: "500",
      },
    },
    tooltip: {
      enabled: !isNoData,
      theme: "light",
      style: {
        fontSize: "14px",
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 300,
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response: any = await apiCall.get(`/dashboard/getvisitordevice`);

        if (response.success && Array.isArray(response.data)) {
          const totalSum = response.data.reduce(
            (sum: number, item: any) => sum + item.total,
            0
          );

          if (response.data.length === 0 || totalSum === 0) {
            setDeviceLabels(["No Data"]);
            setDeviceSeries([1]);
            setIsNoData(true);
          } else {
            const labels = response.data.map((item: any) => item.utm_device);
            const series = response.data.map((item: any) => item.total);
            setDeviceLabels(labels);
            setDeviceSeries(series);
            setIsNoData(false);
          }
        } else {
          setDeviceLabels(["No Data"]);
          setDeviceSeries([1]);
          setIsNoData(true);
        }
      } catch (err) {
        console.error("Failed to fetch visitor data:", err);
        setDeviceLabels(["No Data"]);
        setDeviceSeries([1]);
        setIsNoData(true);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4 text-center">
        Device Usage
      </h3>

      <Chart
        options={deviceOptions}
        series={deviceSeries}
        type="pie"
        height={300}
      />

      {isNoData && (
        <p className="text-center text-gray-500 mt-2">
          No device data available
        </p>
      )}
    </div>
  );
}
