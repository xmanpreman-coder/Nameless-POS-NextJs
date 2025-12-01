"use client";

import { useState, useEffect, useRef } from "react";
import { PlusIcon, TrashBinIcon, SearchIcon, ScanIcon } from "@/icons";

type Product = {
    id: number;
    productName: string;
    productPrice: number;
    productQuantity: number;
    categoryId: number;
    productCode?: string;
    productBarcode?: string;
    productImage?: string;
};

type Customer = {
    id: number;
    customerName: string;
};

type Category = {
    id: number;
    categoryName: string;
};

type CartItem = {
    product: Product;
    quantity: number;
};

export default function POSPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const barcodeInputRef = useRef<HTMLInputElement>(null);
    const [barcodeInput, setBarcodeInput] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

    // Checkout fields
    const [selectedCustomer, setSelectedCustomer] = useState<number | null>(null);
    const [taxPercentage, setTaxPercentage] = useState(10);
    const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
    const [discountValue, setDiscountValue] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState("Cash");
    const [notes, setNotes] = useState("");

    useEffect(() => {
        fetchProducts();
        fetchCustomers();
        fetchCategories();
    }, []);

    // Focus barcode input on load
    useEffect(() => {
        if (barcodeInputRef.current) {
            barcodeInputRef.current.focus();
        }
    }, [loading]);

    const fetchProducts = async () => {
        try {
            const response = await fetch("/api/products");
            const data = await response.json();
            setProducts(data.products || []);
        } catch (error) {
            console.error("Failed to fetch products:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const response = await fetch("/api/customers");
            const data = await response.json();
            setCustomers(data.customers || []);
        } catch (error) {
            console.error("Failed to fetch customers:", error);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await fetch("/api/categories");
            const data = await response.json();
            setCategories(data.data || []);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        }
    };

    const addToCart = (product: Product) => {
        const existingItem = cart.find((item) => item.product.id === product.id);
        if (existingItem) {
            setCart(
                cart.map((item) =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            );
        } else {
            setCart([...cart, { product, quantity: 1 }]);
        }
    };

    const handleBarcodeSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!barcodeInput.trim()) return;

        const product = products.find(p =>
            p.productBarcode === barcodeInput ||
            p.productCode === barcodeInput
        );

        if (product) {
            addToCart(product);
            setBarcodeInput("");
            // Keep focus on input
            if (barcodeInputRef.current) {
                barcodeInputRef.current.focus();
            }
        } else {
            alert("Product not found!");
            setBarcodeInput("");
        }
    };

    const removeFromCart = (productId: number) => {
        setCart(cart.filter((item) => item.product.id !== productId));
    };

    const updateQuantity = (productId: number, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        setCart(
            cart.map((item) =>
                item.product.id === productId ? { ...item, quantity } : item
            )
        );
    };

    const calculateSubtotal = () => {
        return cart.reduce(
            (total, item) => total + item.product.productPrice * item.quantity,
            0
        );
    };

    const calculateDiscount = () => {
        const subtotal = calculateSubtotal();
        if (discountType === "percentage") {
            return Math.round((subtotal * discountValue) / 100);
        }
        return discountValue;
    };

    const calculateTax = () => {
        const subtotal = calculateSubtotal();
        const discount = calculateDiscount();
        return Math.round(((subtotal - discount) * taxPercentage) / 100);
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        const discount = calculateDiscount();
        const tax = calculateTax();
        return subtotal - discount + tax;
    };

    const handleCheckout = async () => {
        if (cart.length === 0) {
            alert("Cart is empty!");
            return;
        }

        const selectedCustomerData = customers.find(c => c.id === selectedCustomer);
        const subtotal = calculateSubtotal();
        const discount = calculateDiscount();
        const tax = calculateTax();
        const total = calculateTotal();

        try {
            const response = await fetch("/api/sales", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    customerId: selectedCustomer,
                    customerName: selectedCustomerData?.customerName || "Walk-in Customer",
                    items: cart.map((item) => ({
                        productId: item.product.id,
                        quantity: item.quantity,
                        unitPrice: item.product.productPrice,
                    })),
                    taxPercentage,
                    taxAmount: tax,
                    discountType,
                    discountValue,
                    discountAmount: discount,
                    totalAmount: total,
                    paymentMethod,
                    paymentStatus: "Paid",
                    notes,
                }),
            });

            if (response.ok) {
                alert("Sale completed successfully!");
                setCart([]);
                setSelectedCustomer(null);
                setDiscountValue(0);
                setNotes("");
                fetchProducts(); // Refresh products to update stock
            } else {
                const error = await response.json();
                alert(`Failed to complete sale: ${error.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error("Checkout error:", error);
            alert("An error occurred during checkout");
        }
    };

    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.productCode?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory ? product.categoryId === selectedCategory : true;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="grid h-[calc(100vh-100px)] grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Products Section */}
            <div className="flex flex-col gap-4 lg:col-span-2">
                {/* Top Bar: Search & Barcode */}
                <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex flex-col gap-4 md:flex-row">
                        {/* Barcode Scanner */}
                        <form onSubmit={handleBarcodeSearch} className="flex-1">
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                                    <ScanIcon />
                                </span>
                                <input
                                    ref={barcodeInputRef}
                                    type="text"
                                    placeholder="Scan barcode..."
                                    value={barcodeInput}
                                    onChange={(e) => setBarcodeInput(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-12 pr-4 text-lg focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>
                        </form>

                        {/* Product Search */}
                        <div className="relative flex-1">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                                <SearchIcon />
                            </span>
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-12 pr-4 text-lg focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                            />
                        </div>
                    </div>

                    {/* Category Filters */}
                    <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${selectedCategory === null
                                    ? "bg-brand-500 text-white"
                                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400"
                                }`}
                        >
                            All Categories
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => setSelectedCategory(category.id)}
                                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${selectedCategory === category.id
                                        ? "bg-brand-500 text-white"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400"
                                    }`}
                            >
                                {category.categoryName}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Product Grid */}
                <div className="flex-1 overflow-y-auto rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
                    {loading ? (
                        <div className="flex h-full items-center justify-center text-gray-500">Loading products...</div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                            {filteredProducts.map((product) => (
                                <div
                                    key={product.id}
                                    className="group cursor-pointer rounded-lg border border-gray-200 p-3 transition hover:border-brand-500 hover:shadow-md dark:border-gray-700 dark:hover:border-brand-500"
                                    onClick={() => addToCart(product)}
                                >
                                    <div className="mb-3 flex aspect-square items-center justify-center rounded bg-gray-100 dark:bg-gray-800">
                                        {/* Placeholder for product image */}
                                        <span className="text-2xl font-bold text-gray-400">
                                            {product.productName.charAt(0)}
                                        </span>
                                    </div>
                                    <h3 className="mb-1 truncate font-semibold text-gray-900 dark:text-white" title={product.productName}>
                                        {product.productName}
                                    </h3>
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-brand-500">
                                            Rp {product.productPrice.toLocaleString()}
                                        </span>
                                        <span className={`text-xs ${product.productQuantity > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                            {product.productQuantity} left
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Cart Section */}
            <div className="flex h-full flex-col rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 lg:col-span-1">
                <div className="border-b border-gray-200 p-4 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Current Order</h2>
                </div>

                {/* Customer Selection */}
                <div className="p-4">
                    <select
                        value={selectedCustomer || ""}
                        onChange={(e) => setSelectedCustomer(e.target.value ? parseInt(e.target.value) : null)}
                        className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                    >
                        <option value="">Walk-in Customer</option>
                        {customers.map((customer) => (
                            <option key={customer.id} value={customer.id}>
                                {customer.customerName}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4">
                    {cart.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-gray-500">
                            <p>Cart is empty</p>
                            <p className="text-sm">Scan barcode or select products</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {cart.map((item) => (
                                <div
                                    key={item.product.id}
                                    className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-800/50"
                                >
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900 dark:text-white">{item.product.productName}</h4>
                                        <p className="text-sm text-gray-500">
                                            Rp {item.product.productPrice.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center rounded-lg border border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-700">
                                            <button
                                                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                                className="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600"
                                            >
                                                -
                                            </button>
                                            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                                className="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600"
                                            >
                                                +
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.product.id)}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            <TrashBinIcon />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Totals & Checkout */}
                <div className="border-t border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                    <div className="mb-4 space-y-2">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                            <span className="font-semibold">Rp {calculateSubtotal().toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-red-500">
                            <div className="flex items-center gap-2">
                                <span>Discount</span>
                                <div className="flex items-center gap-1 rounded border border-red-200 bg-white px-1 dark:border-red-900 dark:bg-gray-800">
                                    <input
                                        type="number"
                                        value={discountValue}
                                        onChange={(e) => setDiscountValue(Number(e.target.value))}
                                        className="w-12 bg-transparent text-right outline-none"
                                    />
                                    <select
                                        value={discountType}
                                        onChange={(e) => setDiscountType(e.target.value as "percentage" | "fixed")}
                                        className="bg-transparent outline-none"
                                    >
                                        <option value="percentage">%</option>
                                        <option value="fixed">Rp</option>
                                    </select>
                                </div>
                            </div>
                            <span>- Rp {calculateDiscount().toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <span className="text-gray-600 dark:text-gray-400">Tax</span>
                                <div className="flex items-center gap-1 rounded border border-gray-300 bg-white px-1 dark:border-gray-600 dark:bg-gray-800">
                                    <input
                                        type="number"
                                        value={taxPercentage}
                                        onChange={(e) => setTaxPercentage(Number(e.target.value))}
                                        className="w-10 bg-transparent text-right outline-none"
                                    />
                                    <span>%</span>
                                </div>
                            </div>
                            <span className="font-semibold">Rp {calculateTax().toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-200 pt-2 text-lg font-bold dark:border-gray-700">
                            <span>Total</span>
                            <span className="text-brand-500">Rp {calculateTotal().toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="mb-4">
                        <select
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                        >
                            <option>Cash</option>
                            <option>Card</option>
                            <option>Transfer</option>
                            <option>E-Wallet</option>
                        </select>
                    </div>

                    <button
                        onClick={handleCheckout}
                        className="w-full rounded-lg bg-brand-500 px-4 py-3 font-bold text-white shadow-lg transition hover:bg-brand-600 hover:shadow-xl disabled:opacity-50"
                        disabled={cart.length === 0}
                    >
                        Pay Now
                    </button>
                </div>
            </div>
        </div>
    );
}