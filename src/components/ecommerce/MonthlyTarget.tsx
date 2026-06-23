import { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import apiCall from "../../utils/apiInterceptor";

export default function MonthlyTarget() {
  const [deviceSeries, setDeviceSeries] = useState<number[]>([]);
  const [deviceLabels, setDeviceLabels] = useState<string[]>([]);
  const [isNoData, setIsNoData] = useState<boolean>(false);

  const getDeviceColor = (label: string) => {
    const normalized = label.trim().toLowerCase();
    if (
      normalized.includes("mobile") ||
      normalized.includes("phone")
    ) {
      return "#008236";
    }
    if (
      normalized.includes("desktop") ||
      normalized.includes("laptop") ||
      normalized.includes("pc")
    ) {
      return "#3B82F6";
    }
    if (
      normalized.includes("tablet") ||
      normalized.includes("ipad") ||
      normalized.includes("tab")
    ) {
      return "#FF5733";
    }
    return "#A3A3A3";
  };

  const deviceColors = isNoData
    ? ["#E5E7EB"]
    : deviceLabels.map(getDeviceColor);

  const deviceOptions: ApexOptions = {
    chart: {
      type: "pie",
    },
    labels: deviceLabels,
    colors: deviceColors,
    fill: {
      colors: deviceColors,
    },
    stroke: {
      colors: ["#ffffff"],
      width: 1,
    },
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
        fontSize: "13px",
        fontWeight: "500",
      },
      formatter: (val: any, { seriesIndex }: any) => {
        return deviceSeries[seriesIndex]?.toString() || val;
      },
    },
    tooltip: {
      enabled: !isNoData,
      theme: "light",
      style: {
        fontSize: "14px",
      },
      y: {
        formatter: (val: number) => `${val}`,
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
        const response: any = await apiCall.get(
          "/dashboard/getvisitordevice"
        );
        if (response.success && Array.isArray(response.data)) {
          const filteredData = response.data.filter(
            (item: any) => Number(item.total) > 0
          );
          const totalSum = filteredData.reduce(
            (sum: number, item: any) => sum + Number(item.total),
            0
          );
          if (filteredData.length === 0 || totalSum === 0) {
            setDeviceLabels(["No Data"]);
            setDeviceSeries([1]);
            setIsNoData(true);
          } else {
            const totalVisits = filteredData.reduce(
              (sum: number, item: any) => sum + Number(item.total),
              0
            );
            
            // Filter devices that have at least 1% of total visits
            const minThreshold = (totalVisits * 1) / 100;
            const significantData = filteredData.filter(
              (item: any) => Number(item.total) >= minThreshold
            );

            if (significantData.length === 0) {
              setDeviceLabels(["No Data"]);
              setDeviceSeries([1]);
              setIsNoData(true);
            } else {
              const labels = significantData.map(
                (item: any) => item.utm_device
              );
              const series = significantData.map(
                (item: any) => Number(item.total)
              );
              setDeviceLabels(labels);
              setDeviceSeries(series);
              setIsNoData(false);
            }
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
