import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Award, Plus, Edit3, Trash2, Loader2, X, Save } from 'lucide-react';
import { loyaltyApi } from '../../api/api';

const EMPTY_FORM = {
  name: '',
  min_transactions: 0,
  min_spent: 0,
  discount_percentage: 0,
  benefit_description: '',
  badge_color: 'amber',
  sort_order: 1,
  is_active: true,
};

export default function LoyaltyManage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { data: tiers = [], isLoading } = useQuery({
    queryKey: ['admin-loyalty-tiers'],
    queryFn: async () => (await loyaltyApi.adminGetAll()).data,
  });

  const formatRupiah = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: tiers.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (tier) => {
    setEditingId(tier.id);
    setForm({
      name: tier.name,
      min_transactions: tier.min_transactions,
      min_spent: Number(tier.min_spent),
      discount_percentage: Number(tier.discount_percentage),
      benefit_description: tier.benefit_description || '',
      badge_color: tier.badge_color || 'amber',
      sort_order: tier.sort_order,
      is_active: Boolean(tier.is_active),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await loyaltyApi.adminUpdate(editingId, form);
        toast.success('Aturan tingkatan loyalitas diperbarui');
      } else {
        await loyaltyApi.adminCreate(form);
        toast.success('Tingkatan loyalitas baru ditambahkan');
      }
      queryClient.invalidateQueries(['admin-loyalty-tiers']);
      setModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan aturan loyalitas');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus tingkatan loyalitas ini?')) return;
    try {
      await loyaltyApi.adminDelete(id);
      queryClient.invalidateQueries(['admin-loyalty-tiers']);
      toast.success('Tingkatan loyalitas dihapus');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus tingkatan');
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <Helmet>
        <title>Konfigurasi Loyalitas & Diskon - SmartResto Admin</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-stone-900 flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-600" />
            Aturan Loyalitas & Diskon Pelanggan
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Atur kriteria jumlah transaksi, akumulasi belanja, dan persentase diskon otomatis per tingkatan member.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Tambah Tingkatan
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-black text-lg text-stone-900">{tier.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      tier.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {tier.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>

                <div className="text-3xl font-black text-amber-600">
                  {Number(tier.discount_percentage)}%{' '}
                  <span className="text-xs font-bold text-stone-500">Diskon</span>
                </div>

                <div className="text-xs text-stone-600 space-y-1 pt-2 border-t border-stone-100">
                  <p>Min. Transaksi: <strong>{tier.min_transactions}x</strong></p>
                  <p>Min. Akumulasi Belanja: <strong>{formatRupiah(tier.min_spent)}</strong></p>
                </div>

                {tier.benefit_description && (
                  <p className="text-xs text-stone-500 pt-1">{tier.benefit_description}</p>
                )}
              </div>

              <div className="flex gap-2 pt-2 border-t border-stone-100">
                <button
                  onClick={() => openEdit(tier)}
                  className="flex-1 py-2 rounded-xl bg-stone-100 hover:bg-amber-100 text-stone-800 text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Kriteria
                </button>
                <button
                  onClick={() => handleDelete(tier.id)}
                  className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-lg text-stone-900">
                {editingId ? 'Edit Tingkatan Loyalitas' : 'Tambah Tingkatan Loyalitas'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-full hover:bg-stone-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Nama Tingkatan</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Gold"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Diskon (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    required
                    value={form.discount_percentage}
                    onChange={(e) => setForm({ ...form, discount_percentage: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Min. Transaksi</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.min_transactions}
                    onChange={(e) => setForm({ ...form, min_transactions: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Min. Total Belanja (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.min_spent}
                    onChange={(e) => setForm({ ...form, min_spent: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Warna Badge</label>
                  <select
                    value={form.badge_color}
                    onChange={(e) => setForm({ ...form, badge_color: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white outline-none focus:border-amber-500"
                  >
                    <option value="stone">Stone (Regular)</option>
                    <option value="slate">Slate (Silver)</option>
                    <option value="amber">Amber (Gold)</option>
                    <option value="indigo">Indigo (Platinum)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Deskripsi Keuntungan</label>
                <textarea
                  rows={2}
                  value={form.benefit_description}
                  onChange={(e) => setForm({ ...form, benefit_description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-amber-500"
                />
              </div>

              <label className="flex items-center gap-2 font-semibold text-stone-700">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="rounded border-stone-300"
                />
                Aktifkan tingkatan ini
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-amber-600 text-white font-bold flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Simpan Aturan
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
