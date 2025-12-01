"use client"

import { useState } from "react"
import {
    Paper, Typography, Box, Button, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow,
    Alert, CircularProgress, Card, CardContent
} from "@mui/material"
import { CloudUploadIcon, SaveIcon } from "@/icons"
import * as XLSX from "xlsx"

export default function ImportProductsPage() {
    const [data, setData] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setLoading(true)
        setError("")
        setSuccess("")

        const reader = new FileReader()
        reader.onload = (evt) => {
            try {
                const bstr = evt.target?.result
                const wb = XLSX.read(bstr, { type: "binary" })
                const wsname = wb.SheetNames[0]
                const ws = wb.Sheets[wsname]
                const jsonData = XLSX.utils.sheet_to_json(ws)
                setData(jsonData)
            } catch (err) {
                setError("Failed to parse file. Please ensure it is a valid Excel file.")
            } finally {
                setLoading(false)
            }
        }
        reader.readAsBinaryString(file)
    }

    const handleImport = async () => {
        if (data.length === 0) return

        setUploading(true)
        setError("")

        try {
            const res = await fetch("/api/products/bulk", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ products: data }),
            })

            const result = await res.json()

            if (!res.ok) {
                throw new Error(result.error || "Failed to import products")
            }

            setSuccess(`Successfully imported ${result.count} products!`)
            setData([])
        } catch (err: any) {
            setError(err.message)
        } finally {
            setUploading(false)
        }
    }

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                Import Products
            </Typography>

            <Card elevation={2} sx={{ mb: 3 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 3 }}>
                        <Typography variant="body1" color="text.secondary">
                            Upload an Excel file (.xlsx, .xls) to import products.
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Required columns: productName, productCode, productPrice, productCost, productQuantity, categoryName
                        </Typography>

                        <Button
                            variant="outlined"
                            component="label"
                            startIcon={<CloudUploadIcon className="w-5 h-5" />}
                            size="large"
                        >
                            Select File
                            <input
                                type="file"
                                hidden
                                accept=".xlsx, .xls, .csv"
                                onChange={handleFileUpload}
                            />
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            {loading && <CircularProgress sx={{ display: 'block', mx: 'auto', my: 2 }} />}

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            {data.length > 0 && (
                <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">Preview ({data.length} items)</Typography>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<SaveIcon className="w-5 h-5" />}
                            onClick={handleImport}
                            disabled={uploading}
                        >
                            {uploading ? "Importing..." : "Import Products"}
                        </Button>
                    </Box>

                    <TableContainer component={Paper} sx={{ maxHeight: 500 }}>
                        <Table stickyHeader size="small">
                            <TableHead>
                                <TableRow>
                                    {Object.keys(data[0] || {}).map((key) => (
                                        <TableCell key={key} sx={{ fontWeight: 'bold' }}>{key}</TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.slice(0, 50).map((row, i) => (
                                    <TableRow key={i}>
                                        {Object.values(row).map((val: any, j) => (
                                            <TableCell key={j}>{String(val)}</TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    {data.length > 50 && (
                        <Typography variant="caption" sx={{ display: 'block', mt: 1, textAlign: 'center' }}>
                            Showing first 50 rows only
                        </Typography>
                    )}
                </>
            )}
        </Box>
    )
}
