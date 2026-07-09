'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Plus, Search, Trash2, Upload, X, Eye, EyeOff, GripVertical, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import { galleryService } from '@/services/galleryService';
import { formatDate, GALLERY_CATEGORIES, cn } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';

const emptyForm = {
  title: '',
  description: '',
  category: 'restaurant',
  isVisible: true,
};

export default function AdminGalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [visibility, setVisibility] = useState('');
  const [selected, setSelected] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 24 };
      if (search) params.search = search;
      if (category) params.category = category;
      if (visibility) params.isVisible = visibility;
      const { data } = await galleryService.getAdminAll(params);
      setItems(data.data || []);
      setTotalPages(data.meta?.pages || 1);
      setSelected([]);
    } catch {
      toast.error('Failed to load gallery');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, visibility]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const clearForm = () => {
    setForm(emptyForm);
    setFiles([]);
    setPreviews((prev) => {
      prev.forEach((url) => URL.revokeObjectURL(url));
      return [];
    });
    setEditing(null);
    setShowForm(false);
  };

  const handleFilesChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (!selectedFiles.length) return;

    if (editing) {
      const file = selectedFiles[0];
      setFiles([file]);
      setPreviews((prev) => {
        prev.forEach((url) => URL.revokeObjectURL(url));
        return [URL.createObjectURL(file)];
      });
    } else {
      setFiles(selectedFiles);
      setPreviews((prev) => {
        prev.forEach((url) => URL.revokeObjectURL(url));
        return selectedFiles.map((f) => URL.createObjectURL(f));
      });
      if (!form.title && selectedFiles.length === 1) {
        setForm((f) => ({
          ...f,
          title: selectedFiles[0].name.replace(/\.[^/.]+$/, ''),
        }));
      }
    }
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description || '',
      category: item.category,
      isVisible: item.isVisible,
    });
    setFiles([]);
    setPreviews([]);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing && files.length === 0) {
      toast.error('Please select at least one image');
      return;
    }
    if (!form.title?.trim() && files.length <= 1) {
      toast.error('Title is required');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title || 'Gallery Image');
      formData.append('description', form.description || '');
      formData.append('category', form.category);
      formData.append('isVisible', String(form.isVisible));

      if (editing) {
        if (files[0]) formData.append('image', files[0]);
        await galleryService.update(editing._id, formData);
        toast.success('Gallery image updated');
      } else {
        files.forEach((file) => formData.append('images', file));
        if (files.length > 1) {
          const itemsMeta = files.map((file, i) => ({
            title: files.length === 1 ? form.title : `${form.title || 'Gallery'} ${i + 1}`,
            description: form.description,
            category: form.category,
            isVisible: form.isVisible,
          }));
          // Use first title as base; for multi, append index in service fallback
          formData.set('title', form.title || 'Gallery Image');
          formData.append('items', JSON.stringify(itemsMeta));
        }
        await galleryService.create(formData);
        toast.success(files.length > 1 ? 'Images uploaded' : 'Image uploaded');
      }

      clearForm();
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this gallery image? This cannot be undone.')) return;
    try {
      await galleryService.delete(id);
      toast.success('Image deleted');
      fetchItems();
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleToggleVisibility = async (item) => {
    try {
      await galleryService.toggleVisibility(item._id, !item.isVisible);
      toast.success(item.isVisible ? 'Image hidden' : 'Image visible');
      fetchItems();
    } catch {
      toast.error('Failed to update visibility');
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selected.length === items.length) setSelected([]);
    else setSelected(items.map((i) => i._id));
  };

  const handleBulkDelete = async () => {
    if (!selected.length) return;
    if (!confirm(`Delete ${selected.length} image(s)?`)) return;
    try {
      await galleryService.bulkDelete(selected);
      toast.success('Selected images deleted');
      fetchItems();
    } catch {
      toast.error('Bulk delete failed');
    }
  };

  const handleBulkVisibility = async (isVisible) => {
    if (!selected.length) return;
    try {
      await galleryService.bulkVisibility(selected, isVisible);
      toast.success(isVisible ? 'Images shown' : 'Images hidden');
      fetchItems();
    } catch {
      toast.error('Bulk update failed');
    }
  };

  const onDragStart = (id) => setDragId(id);

  const onDragOver = (e, overId) => {
    e.preventDefault();
    if (!dragId || dragId === overId) return;
    setItems((prev) => {
      const from = prev.findIndex((i) => i._id === dragId);
      const to = prev.findIndex((i) => i._id === overId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const onDragEnd = async () => {
    if (!dragId) return;
    setDragId(null);
    setSavingOrder(true);
    try {
      await galleryService.reorder(items.map((i) => i._id));
      toast.success('Order saved');
    } catch {
      toast.error('Failed to save order');
      fetchItems();
    } finally {
      setSavingOrder(false);
    }
  };

  const categoryLabel = useMemo(() => {
    const map = Object.fromEntries(GALLERY_CATEGORIES.map((c) => [c.value, c.label]));
    return (value) => map[value] || value;
  }, []);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Gallery</h1>
          <p className="text-sm text-dark-400">Manage website gallery images</p>
        </div>
        <button
          type="button"
          onClick={() => {
            clearForm();
            setShowForm(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Upload Images
        </button>
      </div>

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-500" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by title or description..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setPage(1);
            setCategory(e.target.value);
          }}
          className="input-field lg:w-44"
        >
          <option value="">All Categories</option>
          {GALLERY_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        <select
          value={visibility}
          onChange={(e) => {
            setPage(1);
            setVisibility(e.target.value);
          }}
          className="input-field lg:w-40"
        >
          <option value="">All Visibility</option>
          <option value="true">Visible</option>
          <option value="false">Hidden</option>
        </select>
      </div>

      {selected.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-dark-800 bg-dark-900 p-3">
          <span className="text-sm text-dark-300">{selected.length} selected</span>
          <button type="button" onClick={() => handleBulkVisibility(true)} className="btn-secondary text-xs">
            Bulk Show
          </button>
          <button type="button" onClick={() => handleBulkVisibility(false)} className="btn-secondary text-xs">
            Bulk Hide
          </button>
          <button type="button" onClick={handleBulkDelete} className="btn-danger text-xs">
            Bulk Delete
          </button>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-2xl border border-dark-800 bg-dark-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              {editing ? 'Edit Gallery Image' : 'Upload Gallery Images'}
            </h2>
            <button type="button" onClick={clearForm} className="rounded-lg p-2 text-dark-400 hover:bg-dark-800">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-dark-300">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
                placeholder={files.length > 1 ? 'Base title (optional for multi)' : 'Image title'}
                required={files.length <= 1}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-dark-300">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm text-dark-300">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field min-h-[80px] resize-none"
              placeholder="Optional description"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-dark-300">
            <input
              type="checkbox"
              checked={form.isVisible}
              onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
            />
            Visible on public website
          </label>

          <div>
            <label className="mb-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-dark-700 bg-dark-800/50 px-4 py-8 text-center hover:border-brand-500">
              <Upload className="mb-2 h-8 w-8 text-brand-500" />
              <span className="text-sm text-dark-300">
                {editing ? 'Replace image (optional)' : 'Click to select image(s)'}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple={!editing}
                onChange={handleFilesChange}
                className="hidden"
              />
            </label>

            {(previews.length > 0 || editing?.imageUrl) && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {previews.length > 0
                  ? previews.map((src) => (
                      <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-dark-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt="Preview" className="h-full w-full object-cover" />
                      </div>
                    ))
                  : editing?.imageUrl && (
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-dark-800">
                        <Image src={editing.imageUrl} alt={editing.title} fill className="object-cover" />
                      </div>
                    )}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : editing ? 'Update' : 'Upload'}
            </button>
            <button type="button" onClick={clearForm} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      <div className="mb-4 flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-dark-400">
          <input
            type="checkbox"
            checked={items.length > 0 && selected.length === items.length}
            onChange={toggleSelectAll}
          />
          Select all
        </label>
        {savingOrder && <span className="text-xs text-brand-400">Saving order...</span>}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-dark-800 bg-dark-900 p-3">
              <Skeleton className="mb-3 aspect-[4/3] w-full" />
              <Skeleton className="mb-2 h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No gallery images"
          description="Upload your first image to get started"
          action={
            <button type="button" onClick={() => setShowForm(true)} className="btn-primary">
              Upload Images
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <div
              key={item._id}
              draggable
              onDragStart={() => onDragStart(item._id)}
              onDragOver={(e) => onDragOver(e, item._id)}
              onDragEnd={onDragEnd}
              className={cn(
                'rounded-2xl border bg-dark-900 p-3 transition-shadow',
                dragId === item._id ? 'border-brand-500 opacity-70' : 'border-dark-800',
                selected.includes(item._id) && 'ring-2 ring-brand-500'
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-dark-400">
                  <input
                    type="checkbox"
                    checked={selected.includes(item._id)}
                    onChange={() => toggleSelect(item._id)}
                  />
                  Select
                </label>
                <GripVertical className="h-4 w-4 cursor-grab text-dark-500" aria-hidden />
              </div>

              <button
                type="button"
                onClick={() => setPreviewItem(item)}
                className="relative mb-3 aspect-[4/3] w-full overflow-hidden rounded-xl bg-dark-800"
              >
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </button>

              <h3 className="truncate font-medium text-white">{item.title}</h3>
              <p className="mb-2 text-xs capitalize text-dark-400">{categoryLabel(item.category)}</p>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge variant={item.isVisible ? 'success' : 'danger'}>
                  {item.isVisible ? 'Visible' : 'Hidden'}
                </Badge>
                <span className="text-[10px] text-dark-500">{formatDate(item.createdAt)}</span>
              </div>

              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="rounded-lg p-2 text-dark-300 hover:bg-dark-800"
                  aria-label="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleVisibility(item)}
                  className="rounded-lg p-2 text-dark-300 hover:bg-dark-800"
                  aria-label="Toggle visibility"
                >
                  {item.isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="rounded-lg p-2 text-red-400 hover:bg-dark-800"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary"
          >
            Previous
          </button>
          <span className="flex items-center px-3 text-sm text-dark-400">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="btn-secondary"
          >
            Next
          </button>
        </div>
      )}

      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-dark-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative aspect-video w-full">
              <Image
                src={previewItem.imageUrl}
                alt={previewItem.title}
                fill
                className="object-contain"
                sizes="90vw"
              />
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-white">{previewItem.title}</h3>
              {previewItem.description && (
                <p className="mt-1 text-sm text-dark-400">{previewItem.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
