import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import ChartTab from "../common/ChartTab";
import { useEffect, useState } from "react";
import apiCall from "../../utils/apiInterceptor";

export default function StatisticsChart() {
  const [selected, setSelected] = useState<"optionDay" | "optionOne" | "optionTwo" | "optionThree">("optionDay");
  const [chartData, setChartData] = useState({
    categories: [],
    visit: [],
    visitors: [],
    conversion: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const type =
        selected === "optionDay"
          ? "daily"
          : selected === "optionOne"
            ? "monthly"
            : selected === "optionTwo"
              ? "quarterly"
              : "annually";

      try {
        setLoading(true);
        const res: any = await apiCall.get(`/dashboard/statistics?type=${type}`);
        if (res.success) {
          setChartData(res.data);
        }
      } catch (error) {
        console.error("Error fetching chart data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selected]);

  const options: ApexOptions = {
    legend: { show: false },
    colors: ["#465FFF", "#9CB9FF", "#34D399"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: 310,
      type: "line",
      toolbar: { show: false },
    },
    stroke: {
      curve: "straight",
      width: [2, 2, 2],
    },
    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
      },
    },
    markers: {
      size: 0,
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: { size: 6 },
    },
    grid: {
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    dataLabels: { enabled: false },
    tooltip: { enabled: true },
    xaxis: {
      type: "category",
      categories: chartData.categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: "12px",
          colors: ["#6B7280"],
        },
      },
      title: { text: "", style: { fontSize: "0px" } },
    },
  };

  const series = [
    {
      name: "Visit",
      data: chartData.visit,
    },
    {
      name: "Visitors",
      data: chartData.visitors,
    },
    {
      name: "Conversion",
      data: chartData.conversion,
    },
  ];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
      <div className="flex flex-col gap-5 mb-6 sm:flex-row sm:justify-between">
        <div className="w-full">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Statistics
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            Target you’ve set for each month
          </p>
        </div>
        <div className="flex items-start w-full gap-3 sm:justify-end">
          <ChartTab selected={selected} onSelect={setSelected} />
        </div>
      </div>

      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="min-w-[1000px] xl:min-w-full">
          {!loading && chartData.categories.length > 0 ? (
            <Chart options={options} series={series} type="area" height={310} />
          ) : (
            <div className="text-center py-10 text-gray-400">Loading chart...</div>
          )}
        </div>
      </div>
    </div>
  );
}
