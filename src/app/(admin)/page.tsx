"use client";

import React from "react";
import { DollarLineIcon, BoxIcon, PieChartIcon } from "@/icons";

// Placeholder for Chart (we can implement Recharts or ApexCharts later)
const ChartPlaceholder = () => (
  <div className="h-96 w-full rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
    <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
      Sales & Purchases of Last 7 Days
    </h3>
    <div className="flex h-full items-center justify-center text-gray-400">
      [Chart Component Placeholder]
    </div>
  </div>
);

export default function Ecommerce() {
  return (
    <div className="grid grid-cols-1 gap-4 md:gap-6 2xl:gap-7.5">
      {/* Stats Widgets */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4 2xl:gap-7.5">

        {/* Revenue - Blue */}
        <div className="rounded-lg border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
            <DollarLineIcon />
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <h4 className="text-title-md font-bold text-black dark:text-white">
                Rp 45,231,000
              </h4>
              <span className="text-sm font-medium text-gray-500">Revenue</span>
            </div>
          </div>
        </div>

        {/* Sales Return - Orange */}
        <div className="rounded-lg border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/50 dark:text-orange-400">
            <BoxIcon />
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <h4 className="text-title-md font-bold text-black dark:text-white">
                Rp 1,200,000
              </h4>
              <span className="text-sm font-medium text-gray-500">Sales Return</span>
            </div>
          </div>
        </div>

        {/* Purchase Return - Red */}
        <div className="rounded-lg border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400">
            <BoxIcon />
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <h4 className="text-title-md font-bold text-black dark:text-white">
                Rp 500,000
              </h4>
              <span className="text-sm font-medium text-gray-500">Purchase Return</span>
            </div>
          </div>
        </div>

        {/* Profit - Green */}
        <div className="rounded-lg border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400">
            <PieChartIcon />
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <h4 className="text-title-md font-bold text-black dark:text-white">
                Rp 12,450,000
              </h4>
              <span className="text-sm font-medium text-gray-500">Profit</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 xl:col-span-8">
          <ChartPlaceholder />
        </div>
        <div className="col-span-12 xl:col-span-4">
          {/* Overview / Top Products Placeholder */}
          <div className="h-96 w-full rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
              Overview
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between border-b pb-2">
                <span>Total Sales</span>
                <span className="font-bold">150</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span>Total Purchases</span>
                <span className="font-bold">45</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span>Total Customers</span>
                <span className="font-bold">1,203</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
