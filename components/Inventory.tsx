import React, { useState } from 'react';
import { Product } from '../types';
import ProductForm from './ProductForm';

interface InventoryProps {
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    salonId: string;
}

const Inventory: React.FC<InventoryProps> = ({ products, setProducts, salonId }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const handleOpenModal = (product: Product | null = null) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleSave = (productData: Partial<Product>) => {
        setProducts(prev => {
            if (editingProduct) {
                return prev.map(p => p.id === editingProduct.id ? { ...p, ...productData } as Product : p);
            } else {
                const newProduct: Product = { id: Date.now(), salonId, ...productData } as Product;
                return [newProduct, ...prev];
            }
        });
        handleCloseModal();
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            setProducts(prev => prev.filter(p => p.id !== id));
        }
    };
    
    const getStockBadge = (stock: number, reorder: number) => {
        if (stock <= reorder) {
            return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        }
        if (stock <= reorder * 1.5) {
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        }
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Inventory</h1>
                <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
                    <span>Add Product</span>
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Product Name</th>
                                <th scope="col" className="px-6 py-3">Category</th>
                                <th scope="col" className="px-6 py-3">Stock Level</th>
                                <th scope="col" className="px-6 py-3">Reorder Level</th>
                                <th scope="col" className="px-6 py-3 text-right">Price</th>
                                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(p => (
                                <tr key={p.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                                        {p.name}
                                        <div className="text-xs text-gray-500">{p.brand}</div>
                                    </td>
                                    <td className="px-6 py-4">{p.category}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStockBadge(p.stock_level, p.reorder_level)}`}>
                                            {p.stock_level}
                                            {p.stock_level <= p.reorder_level && ' (Low Stock)'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{p.reorder_level}</td>
                                    <td className="px-6 py-4 text-right font-medium">₹{p.price.toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                        <button onClick={() => handleOpenModal(p)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                                        <button onClick={() => handleDelete(p.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg max-h-full overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{editingProduct ? 'Edit' : 'Add'} Product</h2>
                        <ProductForm product={editingProduct} onSave={handleSave} onCancel={handleCloseModal} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
