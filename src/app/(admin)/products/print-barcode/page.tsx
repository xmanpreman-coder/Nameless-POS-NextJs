"use client"

import { useState, useRef, useEffect } from "react"
import { useReactToPrint } from "react-to-print"
import Barcode from "react-barcode"
import {
    Paper, Typography, Box, Grid, TextField, Button,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    IconButton, Autocomplete, Card, CardContent, Divider,
    FormControl, InputLabel, Select, MenuItem
} from "@mui/material"
import { TrashIcon, PrinterIcon, PlusIcon } from "@/icons"

// Mock data for products (replace with API call)
// In a real app, you'd fetch this from /api/products
interface Product {
    id: number
    productName: string
    productCode: string
    productPrice: number
}

interface PrintItem extends Product {
    quantity: number
}

export default function PrintBarcodePage() {
    const [products, setProducts] = useState<Product[]>([])
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
    const [printItems, setPrintItems] = useState<PrintItem[]>([])
    const [paperSize, setPaperSize] = useState("a4")
    const [loading, setLoading] = useState(true)

    const componentRef = useRef<HTMLDivElement>(null)

    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
    })

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        try {
            const res = await fetch("/api/products")
            const data = await res.json()
            setProducts(data)
        } catch (error) {
            console.error("Failed to fetch products", error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddProduct = () => {
        if (selectedProduct) {
            const exists = printItems.find(item => item.id === selectedProduct.id)
            if (exists) {
                setPrintItems(printItems.map(item =>
                    item.id === selectedProduct.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                ))
            } else {
                setPrintItems([...printItems, { ...selectedProduct, quantity: 10 }])
            }
            setSelectedProduct(null)
        }
    }

    const handleRemoveItem = (id: number) => {
        setPrintItems(printItems.filter(item => item.id !== id))
    }

    const handleQuantityChange = (id: number, qty: number) => {
        setPrintItems(printItems.map(item =>
            item.id === id ? { ...item, quantity: qty } : item
        ))
    }

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                Print Barcodes
            </Typography>

            <Grid container spacing={3}>
                {/* Left Column: Controls */}
                <Grid item xs={12} md={4}>
                    <Card elevation={2}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>Add Products</Typography>

                            <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                                <Autocomplete
                                    fullWidth
                                    options={products}
                                    getOptionLabel={(option) => `${option.productName} (${option.productCode})`}
                                    value={selectedProduct}
                                    onChange={(_, newValue) => setSelectedProduct(newValue)}
                                    renderInput={(params) => <TextField {...params} label="Search Product" size="small" />}
                                />
                                <Button
                                    variant="contained"
                                    onClick={handleAddProduct}
                                    disabled={!selectedProduct}
                                >
                                    <PlusIcon className="w-5 h-5" />
                                </Button>
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            <Typography variant="h6" gutterBottom>Print Settings</Typography>
                            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                                <InputLabel>Paper Size</InputLabel>
                                <Select
                                    value={paperSize}
                                    label="Paper Size"
                                    onChange={(e) => setPaperSize(e.target.value)}
                                >
                                    <MenuItem value="a4">A4 (Sheet)</MenuItem>
                                    <MenuItem value="label">Thermal Label (Single)</MenuItem>
                                </Select>
                            </FormControl>

                            <Button
                                variant="contained"
                                color="primary"
                                fullWidth
                                size="large"
                                startIcon={<PrinterIcon className="w-5 h-5" />}
                                onClick={handlePrint}
                                disabled={printItems.length === 0}
                            >
                                Print Barcodes
                            </Button>
                        </CardContent>
                    </Card>

                    <Card elevation={2} sx={{ mt: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>Selected Items</Typography>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Product</TableCell>
                                            <TableCell width={80}>Qty</TableCell>
                                            <TableCell width={50}></TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {printItems.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight="bold">{item.productName}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{item.productCode}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <TextField
                                                        type="number"
                                                        size="small"
                                                        value={item.quantity}
                                                        onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 0)}
                                                        inputProps={{ min: 1 }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <IconButton size="small" color="error" onClick={() => handleRemoveItem(item.id)}>
                                                        <TrashIcon className="w-4 h-4" />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {printItems.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                    No items selected
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Right Column: Preview */}
                <Grid item xs={12} md={8}>
                    <Card elevation={2}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>Preview</Typography>
                            <Box
                                sx={{
                                    border: '1px dashed #ccc',
                                    bgcolor: '#f5f5f5',
                                    p: 4,
                                    minHeight: 500,
                                    overflow: 'auto',
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}
                            >
                                <div ref={componentRef} style={{ backgroundColor: 'white', padding: '20px', width: paperSize === 'a4' ? '210mm' : 'auto' }}>
                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: '15px',
                                        justifyContent: paperSize === 'a4' ? 'flex-start' : 'center'
                                    }}>
                                        {printItems.flatMap(item =>
                                            Array(item.quantity).fill(item).map((_, idx) => (
                                                <div key={`${item.id}-${idx}`} style={{
                                                    border: '1px solid #eee',
                                                    padding: '10px',
                                                    textAlign: 'center',
                                                    width: '150px',
                                                    height: '100px',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}>
                                                    <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 'bold', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                                                        {item.productName}
                                                    </Typography>
                                                    <Barcode
                                                        value={item.productCode}
                                                        width={1.5}
                                                        height={40}
                                                        fontSize={12}
                                                        margin={0}
                                                    />
                                                    <Typography variant="caption" sx={{ mt: 0.5 }}>
                                                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.productPrice)}
                                                    </Typography>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    )
}
