import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Plus,
  Users,
  X,
  Edit2,
  Trash2,
} from 'lucide-react';
import { tableApi } from '../../api/api';

export default function TableManage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);

  const [formData, setFormData] = useState({
    nomor_meja: '',
    kapasitas: 4,
    status: 'kosong',
    catatan: '',
  });

  const { data: tables = [] } = useQuery({
    queryKey: ['admin-tables'],
    queryFn: async () => (await tableApi.getAll()).data,
  });

  const createMutation = useMutation({
    mutationFn: (data) => tableApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-tables']);
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => tableApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-tables']);
      setIsModalOpen(false);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => tableApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-tables']);
      queryClient.invalidateQueries(['admin-stats']);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => tableApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-tables']);
    },
  });

  const handleOpenAdd = () => {
    setEditingTable(null);
    setFormData({
      nomor_meja: `Meja ${String(tables.length + 1).padStart(2, '0')}`,
      kapasitas: 4,
      status: 'kosong',
      catatan: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t) => {
    setEditingTable(t);
    setFormData({
      nomor_meja: t.nomor_meja,
      kapasitas: t.kapasitas,
      status: t.status,
      catatan: t.catatan || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTable) {
      updateMutation.mutate({ id: editingTable.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleQuickStatus = (table, newStatus) => {
    updateStatusMutation.mutate({ id: table.id, status: newStatus });
  };

  const statusConfig = {
    kosong: {
      label: 'Kosong (Tersedia)',
      bgColor: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-900',
      badgeBg: 'bg-emerald-500 text-white',
    },
    terisi: {
      label: 'Terisi (Dine-in)',
      bgColor: 'bg-red-500/10 border-red-500/40 text-red-900',
      badgeBg: 'bg-red-500 text-white',
    },
    reservasi: {
      label: 'Reservasi',
      bgColor: 'bg-indigo-500/10 border-indigo-500/40 text-indigo-900',
      badgeBg: 'bg-indigo-500 text-white',
    },
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <Helmet>
        <title>Denah & Status Meja - SmartResto Admin</title>
      </Helmet>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            Denah & Manajemen Meja Restoran
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Pantau status keterisian meja secara visual (Kosong, Terisi, atau Reservasi tamu).
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Tambah Meja</span>
        </button>
      </div>

      {/* Status Legend Pills */}
      <div className="flex flex-wrap items-center gap-3 p-4 bg-white rounded-2xl border border-stone-200 text-xs">
        <span className="font-bold text-stone-700">Legenda Status:</span>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Kosong ({tables.filter((t) => t.status === 'kosong').length})</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-800 font-bold">
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          <span>Terisi ({tables.filter((t) => t.status === 'terisi').length})</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 font-bold">
          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
          <span>Reservasi ({tables.filter((t) => t.status === 'reservasi').length})</span>
        </div>
      </div>

      {/* Interactive Visual Grid of Tables */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        {tables.map((table) => {
          const cfg = statusConfig[table.status] || statusConfig.kosong;
          return (
            <div
              key={table.id}
              className={`rounded-3xl p-5 border-2 transition-all shadow-xs flex flex-col justify-between ${cfg.bgColor}`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-stone-500 block">NO. MEJA</span>
                    <h3 className="text-xl font-black tracking-tight">{table.nomor_meja}</h3>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase shadow-xs ${cfg.badgeBg}`}>
                    {table.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-stone-600">
                  <Users className="w-3.5 h-3.5" />
                  <span>Kapasitas: {table.kapasitas} Orang</span>
                </div>

                {table.catatan && (
                  <p className="mt-2 text-[11px] text-stone-500 italic bg-white/60 p-2 rounded-lg border border-stone-200/50">
                    "{table.catatan}"
                  </p>
                )}
              </div>

              {/* Status Switcher & Actions */}
              <div className="mt-5 pt-3 border-t border-stone-200/60 space-y-2">
                <div className="text-[10px] font-bold text-stone-500 uppercase">Ubah Status Cepat:</div>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    onClick={() => handleQuickStatus(table, 'kosong')}
                    className={`py-1 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      table.status === 'kosong' ? 'bg-emerald-600 text-white' : 'bg-white hover:bg-emerald-50 text-stone-700'
                    }`}
                  >
                    Kosong
                  </button>
                  <button
                    onClick={() => handleQuickStatus(table, 'terisi')}
                    className={`py-1 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      table.status === 'terisi' ? 'bg-red-600 text-white' : 'bg-white hover:bg-red-50 text-stone-700'
                    }`}
                  >
                    Terisi
                  </button>
                  <button
                    onClick={() => handleQuickStatus(table, 'reservasi')}
                    className={`py-1 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      table.status === 'reservasi' ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-indigo-50 text-stone-700'
                    }`}
                  >
                    Reservasi
                  </button>
                </div>

                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    onClick={() => handleOpenEdit(table)}
                    className="p-1 text-stone-500 hover:text-stone-900 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Hapus meja ${table.nomor_meja}?`)) {
                        deleteMutation.mutate(table.id);
                      }
                    }}
                    className="p-1 text-stone-500 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add / Edit Table */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-extrabold text-base text-stone-900">
                {editingTable ? 'Edit Data Meja' : 'Tambah Meja Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-stone-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Nomor / Nama Meja</label>
                <input
                  type="text"
                  required
                  value={formData.nomor_meja}
                  onChange={(e) => setFormData({ ...formData, nomor_meja: e.target.value })}
                  placeholder="Contoh: Meja 11 / VIP 3"
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Kapasitas (Kursi)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="50"
                  value={formData.kapasitas}
                  onChange={(e) => setFormData({ ...formData, kapasitas: Number(e.target.value) })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Status Meja</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                >
                  <option value="kosong">Kosong (Tersedia)</option>
                  <option value="terisi">Terisi (Dine-in)</option>
                  <option value="reservasi">Reservasi Tamu</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Catatan Khusus Meja</label>
                <input
                  type="text"
                  value={formData.catatan}
                  onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                  placeholder="Area Outdoor Smoking / Dekat AC"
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
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold shadow-md cursor-pointer"
                >
                  Simpan Meja
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
