"use client";

import { useState, useEffect } from "react";

type Stats = {
    totalSales: number;
    totalRevenue: number;
    totalProducts: number;
    totalCustomers: number;
    todaySales: number;
    todayRevenue: number;
};

export default function ReportsPage() {
    const [stats, setStats] = useState<Stats>({
        totalSales: 0,
        totalRevenue: 0,
        totalProducts: 0,
        totalCustomers: 0,
        todaySales: 0,
        todayRevenue: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            // Fetch sales
            const salesRes = await fetch("/api/sales");
            const salesData = await salesRes.json();
            const sales = salesData.sales || [];

            // Fetch products
            const productsRes = await fetch("/api/products");
            const productsData = await productsRes.json();
            const products = productsData.products || [];

            // Fetch customers
            const customersRes = await fetch("/api/customers");
            const customersData = await customersRes.json();
            const customers = customersData.customers || [];

            // Calculate stats
            const totalRevenue = sales.reduce((sum: number, sale: any) => sum + sale.totalAmount, 0);
            const today = new Date().toDateString();
            const todaySalesData = sales.filter((sale: any) =>
                new Date(sale.createdAt).toDateString() === today
            );
            const todayRevenue = todaySalesData.reduce((sum: number, sale: any) => sum + sale.totalAmount, 0);

            setStats({
                totalSales: sales.length,
                totalRevenue,
                totalProducts: products.length,
                totalCustomers: customers.length,
                todaySales: todaySalesData.length,
                todayRevenue,
            });
        } catch (error) {
            console.error("Failed to fetch stats:", error);
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, subtitle }: { title: string; value: string | number; subtitle?: string }) => (
        <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-400">{title}</h3>
            <p className="text-3xl font-bold text-brand-500">{value}</p>
            {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
        </div>
    );

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold">Reports & Analytics</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Business performance overview
                </p>
            </div>

            {loading ? (
                <div className="text-center py-8">Loading reports...</div>
            ) : (
                <>
                    {/* Overview Stats */}
                    <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <StatCard
                            title="Total Sales"
                            value={stats.totalSales}
                            subtitle="All time transactions"
                        />
                        <StatCard
                            title="Total Revenue"
                            value={`Rp ${stats.totalRevenue.toLocaleString()}`}
                            subtitle="All time earnings"
                        />
                        <StatCard
                            title="Total Products"
                            value={stats.totalProducts}
                            subtitle="In inventory"
                        />
                        <StatCard
                            title="Total Customers"
                            value={stats.totalCustomers}
                            subtitle="Registered customers"
                        />
                        <StatCard
                            title="Today's Sales"
                            value={stats.todaySales}
                            subtitle="Transactions today"
                        />
                        <StatCard
                            title="Today's Revenue"
                            value={`Rp ${stats.todayRevenue.toLocaleString()}`}
                            subtitle="Earnings today"
                        />
                    </div>

                    {/* Additional Reports Section */}
                    <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                        <h2 className="mb-4 text-xl font-bold">Detailed Reports</h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            More detailed reports and analytics features will be available here.
                        </p>
                        <div className="mt-4 space-y-2">
                            <button className="w-full rounded-lg border border-gray-300 px-4 py-3 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800">
                                📊 Sales by Date Range
                            </button>
                            <button className="w-full rounded-lg border border-gray-300 px-4 py-3 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800">
                                📈 Top Selling Products
                            </button>
                            <button className="w-full rounded-lg border border-gray-300 px-4 py-3 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800">
                                👥 Customer Purchase History
                            </button>
                            <button className="w-full rounded-lg border border-gray-300 px-4 py-3 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800">
                                💰 Payment Method Analysis
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
