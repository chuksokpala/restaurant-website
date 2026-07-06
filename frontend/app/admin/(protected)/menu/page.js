'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Pencil, Trash2, Star, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { menuService } from '@/services/menuService';
import { formatCurrency, CATEGORIES } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Badge from '@/components/ui/Badge';

export default function AdminMenuPage() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '', description: '', price: '', category: 'main-course',
    stockQuantity: '10', featured: false, bestSeller: false, available: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchMenus = async () => {
    try {
      const { data } = await menuService.getAll({ limit: 100 });
      setMenus(data.data || []);
    } catch {
      toast.error('Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMenus(); }, []);

  const resetForm = () => {
    setForm({ title: '', description: '', price: '', category: 'main-course', stockQuantity: '10', featured: false, bestSeller: false, available: true });
    setImageFile(null);
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (menu) => {
    setEditing(menu._id);
    setForm({
      title: menu.title,
      description: menu.description,
      price: String(menu.price),
      category: menu.category,
      stockQuantity: String(menu.stockQuantity),
      featured: menu.featured,
      bestSeller: menu.bestSeller,
      available: menu.available,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      if (imageFile) formData.append('image', imageFile);

      if (editing) {
        await menuService.update(editing, formData);
        toast.success('Menu item updated');
      } else {
        await menuService.create(formData);
        toast.success('Menu item created');
      }
      resetForm();
      fetchMenus();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this menu item?')) return;
    try {
      await menuService.delete(id);
      setMenus(menus.filter((m) => m._id !== id));
      toast.success('Deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleToggle = async (id, action, current) => {
    try {
      const fn = action === 'featured' ? menuService.toggleFeatured
        : action === 'bestseller' ? menuService.toggleBestSeller
        : menuService.toggleAvailability;
      await fn(id, !current);
      fetchMenus();
      toast.success('Updated');
    } catch {
      toast.error('Toggle failed');
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-white">Menu Management</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-2xl border border-dark-800 bg-dark-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">{editing ? 'Edit Item' : 'New Menu Item'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="input-field" required />
            <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} type="number" placeholder="Price" className="input-field" required />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <input value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} type="number" placeholder="Stock" className="input-field" required />
          </div>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="input-field min-h-[80px]" required />
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="text-sm text-dark-400" />
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-dark-300">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured
            </label>
            <label className="flex items-center gap-2 text-sm text-dark-300">
              <input type="checkbox" checked={form.bestSeller} onChange={(e) => setForm({ ...form, bestSeller: e.target.checked })} /> Best Seller
            </label>
            <label className="flex items-center gap-2 text-sm text-dark-300">
              <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /> Available
            </label>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : 'Save'}</button>
            <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-dark-800">
        <table className="w-full text-sm">
          <thead className="bg-dark-900 text-dark-400">
            <tr>
              <th className="px-4 py-3 text-left">Item</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Stock</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-800 bg-dark-900/50">
            {menus.map((menu) => (
              <tr key={menu._id} className="text-dark-300">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-dark-800">
                      {menu.image?.url ? (
                        <Image src={menu.image.url} alt={menu.title} fill className="object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center">🍽️</span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-white">{menu.title}</p>
                      <div className="flex gap-1">
                        {menu.featured && <Badge variant="brand">Featured</Badge>}
                        {menu.bestSeller && <Badge variant="warning">Best</Badge>}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize">{menu.category?.replace('-', ' ')}</td>
                <td className="px-4 py-3">{formatCurrency(menu.price)}</td>
                <td className="px-4 py-3">{menu.stockQuantity}</td>
                <td className="px-4 py-3">
                  <Badge variant={menu.available ? 'success' : 'danger'}>
                    {menu.available ? 'Available' : 'Out of Stock'}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(menu)} className="rounded p-1.5 hover:bg-dark-800"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => handleToggle(menu._id, 'featured', menu.featured)} className="rounded p-1.5 hover:bg-dark-800"><Star className="h-4 w-4" /></button>
                    <button onClick={() => handleToggle(menu._id, 'available', menu.available)} className="rounded p-1.5 hover:bg-dark-800">
                      {menu.available ? <ToggleRight className="h-4 w-4 text-green-400" /> : <ToggleLeft className="h-4 w-4 text-red-400" />}
                    </button>
                    <button onClick={() => handleDelete(menu._id)} className="rounded p-1.5 text-red-400 hover:bg-dark-800"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
