import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Plus, AlertTriangle, CheckCircle, Edit2, Trash2, X } from 'lucide-react';
import { ingredientApi } from '../../api/api';

export default function Ingredients() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    nama_bahan: '',
    stok: '',
    satuan: 'kg',
    min_stok: 5,
  });

  const { data: ingredients = [] } = useQuery({
    queryKey: ['admin-ingredients'],
    queryFn: async () => (await ingredientApi.getAll()).data,
  });

  const createMutation = useMutation({
    mutationFn: (data) => ingredientApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-ingredients']);
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => ingredientApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-ingredients']);
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => ingredientApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-ingredients']);
    },
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({ nama_bahan: '', stok: '', satuan: 'kg', min_stok: 5 });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      nama_bahan: item.nama_bahan,
      stok: item.stok,
      satuan: item.satuan,
      min_stok: item.min_stok,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <Helmet>
        <title>Stok Bahan Baku - SmartResto Admin</title>
      </Helmet>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            Manajemen Stok Bahan Baku
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Pantau persediaan daging Wagyu, susu, kopi, dan bahan masakan agar dapur tidak kehabisan stok.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Tambah Bahan Baku</span>
        </button>
      </div>

      {/* Ingredients Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider border-b border-stone-200">
            <tr>
              <th className="py-3.5 px-5 font-bold">Nama Bahan Baku</th>
              <th className="py-3.5 px-5 font-bold">Sisa Stok</th>
              <th className="py-3.5 px-5 font-bold">Batas Minimum</th>
              <th className="py-3.5 px-5 font-bold">Status Indikator</th>
              <th className="py-3.5 px-5 font-bold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {ingredients.map((ing) => {
              const isLow = Number(ing.stok) <= Number(ing.min_stok);
              return (
                <tr key={ing.id} className="hover:bg-stone-50/60 transition-colors">
                  <td className="py-3.5 px-5 font-bold text-stone-900">
                    {ing.nama_bahan}
                  </td>
                  <td className="py-3.5 px-5 font-extrabold text-stone-900">
                    {ing.stok} {ing.satuan}
                  </td>
                  <td className="py-3.5 px-5 text-stone-500">
                    {ing.min_stok} {ing.satuan}
                  </td>
                  <td className="py-3.5 px-5">
                    {isLow ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200">
                        <AlertTriangle className="w-3 h-3 text-red-600" />
                        <span>Stok Kritis / Perlu Belanja</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle className="w-3 h-3 text-emerald-600" />
                        <span>Stok Aman</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(ing)}
                        className="p-1.5 text-stone-500 hover:text-amber-600 rounded-lg hover:bg-amber-50"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Hapus bahan "${ing.nama_bahan}"?`)) {
                            deleteMutation.mutate(ing.id);
                          }
                        }}
                        className="p-1.5 text-stone-500 hover:text-red-600 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-extrabold text-base text-stone-900">
                {editingItem ? 'Edit Bahan Baku' : 'Tambah Bahan Baku'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-stone-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Nama Bahan</label>
                <input
                  type="text"
                  required
                  value={formData.nama_bahan}
                  onChange={(e) => setFormData({ ...formData, nama_bahan: e.target.value })}
                  placeholder="Contoh: Daging Wagyu Slice"
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Jumlah Stok</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.stok}
                    onChange={(e) => setFormData({ ...formData, stok: e.target.value })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Satuan</label>
                  <input
                    type="text"
                    required
                    value={formData.satuan}
                    onChange={(e) => setFormData({ ...formData, satuan: e.target.value })}
                    placeholder="kg / liter / pcs"
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Batas Minimum Peringatan</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.min_stok}
                  onChange={(e) => setFormData({ ...formData, min_stok: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-200 font-bold text-stone-600 hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold shadow-md cursor-pointer"
                >
                  Simpan Bahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
