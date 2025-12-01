"use client"

import { useState, useEffect } from "react"
import {
    Paper, Typography, Button, TextField, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, IconButton,
    Dialog, DialogTitle, DialogContent, DialogActions, Box,
    Alert, Snackbar
} from "@mui/material"
import { PlusIcon, EditIcon, TrashIcon } from "@/icons"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

interface Brand {
    id: number
    name: string
    slug: string
    description?: string
    _count?: {
        products: number
    }
}

const brandSchema = z.object({
    name: z.string().min(1, "Name is required"),
    slug: z.string().min(1, "Slug is required"),
    description: z.string().optional(),
})

type BrandForm = z.infer<typeof brandSchema>

export default function BrandsPage() {
    const [brands, setBrands] = useState<Brand[]>([])
    const [loading, setLoading] = useState(true)
    const [open, setOpen] = useState(false)
    const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
    const [searchTerm, setSearchTerm] = useState("")
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" })

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<BrandForm>({
        resolver: zodResolver(brandSchema)
    })

    useEffect(() => {
        fetchBrands()
    }, [])

    const fetchBrands = async () => {
        try {
            const res = await fetch("/api/brands")
            const data = await res.json()
            setBrands(data)
        } catch (error) {
            showSnackbar("Failed to fetch brands", "error")
        } finally {
            setLoading(false)
        }
    }

    const onSubmit = async (data: BrandForm) => {
        try {
            const url = editingBrand ? `/api/brands/${editingBrand.id}` : "/api/brands"
            const method = editingBrand ? "PUT" : "POST"

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            })

            if (!res.ok) throw new Error("Failed to save brand")

            showSnackbar(editingBrand ? "Brand updated" : "Brand created", "success")
            handleClose()
            fetchBrands()
        } catch (error) {
            showSnackbar("Operation failed", "error")
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this brand?")) return

        try {
            const res = await fetch(`/api/brands/${id}`, { method: "DELETE" })
            if (!res.ok) throw new Error("Failed to delete")

            showSnackbar("Brand deleted", "success")
            fetchBrands()
        } catch (error) {
            showSnackbar("Failed to delete brand", "error")
        }
    }

    const handleEdit = (brand: Brand) => {
        setEditingBrand(brand)
        setValue("name", brand.name)
        setValue("slug", brand.slug)
        setValue("description", brand.description || "")
        setOpen(true)
    }

    const handleClose = () => {
        setOpen(false)
        setEditingBrand(null)
        reset()
    }

    const showSnackbar = (message: string, severity: "success" | "error") => {
        setSnackbar({ open: true, message, severity })
    }

    const filteredBrands = brands.filter(b =>
        b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.slug.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
                <Typography variant="h5" fontWeight="bold">Brands</Typography>
                <Button
                    variant="contained"
                    startIcon={<PlusIcon className="w-5 h-5" />}
                    onClick={() => setOpen(true)}
                >
                    Add Brand
                </Button>
            </Box>

            <Paper sx={{ mb: 3, p: 2 }}>
                <TextField
                    fullWidth
                    size="small"
                    placeholder="Search brands..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </Paper>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Slug</TableCell>
                            <TableCell>Products Count</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">Loading...</TableCell>
                            </TableRow>
                        ) : filteredBrands.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">No brands found</TableCell>
                            </TableRow>
                        ) : (
                            filteredBrands.map((brand) => (
                                <TableRow key={brand.id}>
                                    <TableCell>{brand.name}</TableCell>
                                    <TableCell>{brand.slug}</TableCell>
                                    <TableCell>{brand._count?.products || 0}</TableCell>
                                    <TableCell align="right">
                                        <IconButton color="primary" onClick={() => handleEdit(brand)}>
                                            <EditIcon className="w-4 h-4" />
                                        </IconButton>
                                        <IconButton color="error" onClick={() => handleDelete(brand.id)}>
                                            <TrashIcon className="w-4 h-4" />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogTitle>{editingBrand ? "Edit Brand" : "Add Brand"}</DialogTitle>
                    <DialogContent>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                            <TextField
                                label="Name"
                                fullWidth
                                {...register("name")}
                                error={!!errors.name}
                                helperText={errors.name?.message}
                                onChange={(e) => {
                                    setValue("name", e.target.value)
                                    if (!editingBrand) {
                                        setValue("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"))
                                    }
                                }}
                            />
                            <TextField
                                label="Slug"
                                fullWidth
                                {...register("slug")}
                                error={!!errors.slug}
                                helperText={errors.slug?.message}
                            />
                            <TextField
                                label="Description"
                                fullWidth
                                multiline
                                rows={3}
                                {...register("description")}
                            />
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleClose}>Cancel</Button>
                        <Button type="submit" variant="contained">Save</Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    )
}
