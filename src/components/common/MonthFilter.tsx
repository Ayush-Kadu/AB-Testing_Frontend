import React, { useState } from 'react';

interface MonthFilterProps {
  onMonthChange: (month: number | null, year: number | null) => void;
  className?: string;
}

const MonthFilter: React.FC<MonthFilterProps> = ({ onMonthChange, className = '' }) => {
  const [selectedMonth, setSelectedMonth] = useState<number | null>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number | null>(new Date().getFullYear());
  const [showAllTime, setShowAllTime] = useState<boolean>(false);

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const handleAllTimeToggle = () => {
    const newValue = !showAllTime;
    setShowAllTime(newValue);
    onMonthChange(newValue ? null : selectedMonth, newValue ? null : selectedYear);
  };

  const handleMonthChange = (month: number | null) => {
    setSelectedMonth(month);
    onMonthChange(month, selectedYear);
  };

  const handleYearChange = (year: number | null) => {
    setSelectedYear(year);
    onMonthChange(selectedMonth, year);
  };

  return (
    <div
      className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-white dark:bg-gray-800 shadow rounded-xl ${className}`}
    >
      {/* All Time Toggle */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Show All Time:
        </label>
        <button
          onClick={handleAllTimeToggle}
          className={`px-3 py-2 text-sm rounded-lg border transition ${showAllTime
              ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
              : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:text-white dark:border-gray-600 dark:hover:bg-gray-600'
            }`}
        >
          {showAllTime ? 'Yes' : 'No'}
        </button>
      </div>

      {/* Month Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Month:
        </label>
        <select
          value={selectedMonth || ''}
          onChange={(e) => handleMonthChange(e.target.value ? parseInt(e.target.value) : null)}
          disabled={showAllTime}
          className={`px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${showAllTime ? 'opacity-50 cursor-not-allowed' : ''
            }`}
        >
          {months.map((month) => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </select>
      </div>

      {/* Year Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Year:
        </label>
        <select
          value={selectedYear || ''}
          onChange={(e) => handleYearChange(e.target.value ? parseInt(e.target.value) : null)}
          disabled={showAllTime}
          className={`px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${showAllTime ? 'opacity-50 cursor-not-allowed' : ''
            }`}
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      {/* Info */}
      <div className="text-sm text-gray-600 dark:text-gray-400 mt-2 sm:mt-0 sm:ml-auto">
        {showAllTime ? (
          <span className="font-semibold">Showing: All Time</span>
        ) : (
          <>
            Showing: <span className="font-semibold">{months[(selectedMonth || 1) - 1]?.label} {selectedYear}</span>
          </>
        )}
      </div>
    </div>
  );
};

export default MonthFilter;
