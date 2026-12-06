import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Star,
  X,
} from 'lucide-react';
import { useMenus } from '../../context/MenuContext';

export default function MenuManage() {
  const {
    categories,
    getMenus,
    addMenu,
    updateMenu,
    deleteMenu,
    toggleFavorite,
  } = useMenus();

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [page, setPage] = useState(1);
  const limit = 10;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [errors, setErrors] = useState({});
  const [previewUrl, setPreviewUrl] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    nama_menu: '',
    category_id: '',
    harga: '',
    stok_tersedia: 50,
    gambar: '',
    img: null,
    deskripsi: '',
    is_favorite: false,
    is_active: true,
  });

  // Paginated Menus Query
  const { data: menuResponse, isLoading, isError } = useQuery({
    queryKey: ['admin-menus', page, search, selectedCat],
    queryFn: () => getMenus({ page, limit, category_id: selectedCat, search }),
  });

  const menus = menuResponse?.data || [];
  const meta = menuResponse?.meta || { current_page: 1, last_page: 1, total: menus.length };

  const resetForm = () => {
    setEditingMenu(null);
    setErrors({});
    setPreviewUrl('');
    setFormData({
      nama_menu: '',
      category_id: categories[0]?.id || '',
      harga: '',
      stok_tersedia: 50,
      gambar: '',
      img: null,
      deskripsi: '',
      is_favorite: false,
      is_active: true,
    });
  };

  const handleOpenAdd = () => {
    resetForm();
    if (categories.length > 0) {
      setFormData((prev) => ({ ...prev, category_id: categories[0].id }));
    }
    setIsModalOpen(true);
  };

  const handleOpenEdit = (menu) => {
    setEditingMenu(menu);
    setErrors({});
    setPreviewUrl(menu.img_url || menu.gambar || '');
    setFormData({
      nama_menu: menu.nama_menu,
      category_id: menu.category_id,
      harga: menu.harga,
      stok_tersedia: menu.stok_tersedia,
      gambar: menu.gambar || '',
      img: null,
      deskripsi: menu.deskripsi || '',
      is_favorite: Boolean(menu.is_favorite),
      is_active: Boolean(menu.is_active),
    });
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, img: file }));
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const payload = new FormData();
    payload.append('nama_menu', formData.nama_menu);
    payload.append('category_id', formData.category_id);
    payload.append('harga', formData.harga);
    payload.append('stok_tersedia', formData.stok_tersedia);
    payload.append('deskripsi', formData.deskripsi || '');
    payload.append('is_favorite', formData.is_favorite ? '1' : '0');
    payload.append('is_active', formData.is_active ? '1' : '0');
    if (formData.img) {
      payload.append('img', formData.img);
    } else if (formData.gambar) {
      payload.append('gambar', formData.gambar);
    }

    try {
      if (editingMenu) {
        await updateMenu.mutateAsync({ id: editingMenu.id, data: payload });
        toast.success('Menu berhasil diperbarui!');
      } else {
        await addMenu.mutateAsync(payload);
        toast.success('Menu berhasil disimpan!');
      }
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors || {});
        toast.error('Periksa kembali data yang dimasukkan.');
      } else {
        toast.error('Gagal menyimpan data menu.');
      }
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus menu "${name}"?`)) return;
    try {
      await deleteMenu.mutateAsync(id);
      toast.success(`Menu "${name}" berhasil dihapus.`);
    } catch {
      toast.error('Terjadi kesalahan saat menghapus menu.');
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      await toggleFavorite.mutateAsync(id);
      toast.success('Status favorit diperbarui.');
    } catch {
      toast.error('Gagal mengubah status favorit.');
    }
  };

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <Helmet>
        <title>Manajemen Menu - SmartResto Admin</title>
      </Helmet>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            Manajemen Menu Restoran
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Kelola daftar menu, foto sajian, harga jual, stok bahan, dan status rekomendasi chef.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Tambah Menu Baru</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-200">
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
          <button
            onClick={() => {
              setSelectedCat('all');
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              selectedCat === 'all'
                ? 'bg-amber-500 text-stone-950'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Semua ({meta.total})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setSelectedCat(c.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                selectedCat === c.id
                  ? 'bg-amber-500 text-stone-950'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {c.nama_kategori}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari menu..."
            className="w-full text-xs pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-hidden focus:border-amber-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Menus Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider border-b border-stone-200">
              <tr>
                <th className="py-3.5 px-4 font-bold">Menu</th>
                <th className="py-3.5 px-4 font-bold">Kategori</th>
                <th className="py-3.5 px-4 font-bold">Harga</th>
                <th className="py-3.5 px-4 font-bold">Stok</th>
                <th className="py-3.5 px-4 font-bold">Rekomendasi</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-stone-400">
                    Memuat data menu...
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-red-500">
                    Gagal memuat data menu.
                  </td>
                </tr>
              ) : menus.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-stone-400">
                    Tidak ada menu ditemukan.
                  </td>
                </tr>
              ) : (
                menus.map((menu) => (
                  <tr key={menu.id} className="hover:bg-amber-50/20 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={menu.gambar}
                          alt={menu.nama_menu}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200"
                        />
                        <div className="overflow-hidden">
                          <p className="font-bold text-stone-900 truncate max-w-xs">{menu.nama_menu}</p>
                          <p className="text-[11px] text-stone-400 truncate max-w-xs">{menu.deskripsi}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-stone-600">
                      {menu.category?.nama_kategori}
                    </td>
                    <td className="py-3 px-4 font-bold text-stone-900">
                      {formatRupiah(menu.harga)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          menu.stok_tersedia > 10
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {menu.stok_tersedia} porsi
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleFavorite(menu.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                          menu.is_favorite
                            ? 'bg-amber-500 text-stone-950'
                            : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                        }`}
                      >
                        <Star className={`w-3 h-3 ${menu.is_favorite ? 'fill-stone-950' : ''}`} />
                        <span>{menu.is_favorite ? 'Chef Pick' : 'Biasa'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          menu.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {menu.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(menu)}
                          className="p-1.5 text-stone-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Menu"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(menu.id, menu.nama_menu)}
                          className="p-1.5 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Menu"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Control */}
        {meta.last_page > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-stone-100 bg-stone-50/50 text-xs">
            <span className="text-stone-500 font-medium">
              Halaman {meta.current_page} dari {meta.last_page} ({meta.total} menu)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={meta.current_page <= 1}
                className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 font-semibold disabled:opacity-40 hover:bg-stone-100 cursor-pointer disabled:cursor-not-allowed"
              >
                Sebelumnya
              </button>
              {Array.from({ length: meta.last_page }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-8 h-8 rounded-lg font-bold transition-colors cursor-pointer ${
                    pageNum === meta.current_page
                      ? 'bg-amber-500 text-stone-950'
                      : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                disabled={meta.current_page >= meta.last_page}
                className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 font-semibold disabled:opacity-40 hover:bg-stone-100 cursor-pointer disabled:cursor-not-allowed"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-extrabold text-base text-stone-900">
                {editingMenu ? 'Edit Menu Restoran' : 'Tambah Menu Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Nama Menu</label>
                <input
                  type="text"
                  required
                  value={formData.nama_menu}
                  onChange={(e) => setFormData({ ...formData, nama_menu: e.target.value })}
                  placeholder="Contoh: Burger Wagyu Spesial"
                  className={`w-full p-2.5 bg-stone-50 border rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden ${
                    errors.nama_menu ? 'border-red-500' : 'border-stone-200'
                  }`}
                />
                {errors.nama_menu && (
                  <p className="text-red-500 text-[11px] mt-1">{errors.nama_menu[0]}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Kategori</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className={`w-full p-2.5 bg-stone-50 border rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden ${
                      errors.category_id ? 'border-red-500' : 'border-stone-200'
                    }`}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nama_kategori}
                      </option>
                    ))}
                  </select>
                  {errors.category_id && (
                    <p className="text-red-500 text-[11px] mt-1">{errors.category_id[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.harga}
                    onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                    placeholder="45000"
                    className={`w-full p-2.5 bg-stone-50 border rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden ${
                      errors.harga ? 'border-red-500' : 'border-stone-200'
                    }`}
                  />
                  {errors.harga && (
                    <p className="text-red-500 text-[11px] mt-1">{errors.harga[0]}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Stok Tersedia</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stok_tersedia}
                    onChange={(e) => setFormData({ ...formData, stok_tersedia: Number(e.target.value) })}
                    className={`w-full p-2.5 bg-stone-50 border rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden ${
                      errors.stok_tersedia ? 'border-red-500' : 'border-stone-200'
                    }`}
                  />
                  {errors.stok_tersedia && (
                    <p className="text-red-500 text-[11px] mt-1">{errors.stok_tersedia[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">URL Gambar (Opsional)</label>
                  <input
                    type="text"
                    value={formData.gambar}
                    onChange={(e) => {
                      setFormData({ ...formData, gambar: e.target.value });
                      if (!formData.img) setPreviewUrl(e.target.value);
                    }}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Upload Gambar Menu</label>
                <input
                  name="img"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full border border-stone-200 rounded-xl p-2 bg-stone-50 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-amber-100 file:text-amber-800 hover:file:bg-amber-200"
                />
                {errors.img && (
                  <p className="text-red-500 text-[11px] mt-1">{errors.img[0]}</p>
                )}
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Preview Menu"
                    className="mt-2 h-24 w-24 object-cover rounded-xl border border-stone-200"
                  />
                )}
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Deskripsi & Bahan Menu</label>
                <textarea
                  rows="3"
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  placeholder="Jelaskan cita rasa, bumbu, dan keistimewaan menu ini..."
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-700">
                  <input
                    type="checkbox"
                    checked={formData.is_favorite}
                    onChange={(e) => setFormData({ ...formData, is_favorite: e.target.checked })}
                    className="w-4 h-4 text-amber-500 rounded focus:ring-amber-400"
                  />
                  <span>Tandai Sebagai Favorit (Chef's Pick)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-700">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 text-amber-500 rounded focus:ring-amber-400"
                  />
                  <span>Menu Aktif Dijual</span>
                </label>
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 font-bold hover:bg-stone-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={addMenu.isPending || updateMenu.isPending}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  {addMenu.isPending || updateMenu.isPending ? 'Menyimpan...' : 'Simpan Data Menu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
