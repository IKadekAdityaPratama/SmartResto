<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\RestaurantTable;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use App\Models\User;
use App\Services\LoyaltyService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CustomerController extends Controller
{
    /**
     * Customer dashboard overview: profile, loyalty tier, stats, benefits, recent orders.
     */
    public function dashboard(Request $request, LoyaltyService $loyaltyService)
    {
        $customer = $request->user()->load('loyaltyTier');
        $loyaltySummary = $loyaltyService->getCustomerLoyaltySummary($customer);

        $recentTransactions = Transaction::with(['details.menu', 'table'])
            ->where('customer_id', $customer->id)
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        return response()->json([
            'profile' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'phone' => $customer->phone,
                'role' => $customer->role,
                'created_at' => $customer->created_at,
            ],
            'loyalty' => $loyaltySummary,
            'recent_transactions' => $recentTransactions,
        ]);
    }

    /**
     * Customer's own transaction history with search, date filter, and sort.
     */
    public function transactions(Request $request)
    {
        $customer = $request->user();

        $query = Transaction::with(['details.menu', 'table'])
            ->where('customer_id', $customer->id);

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where('invoice_code', 'like', "%{$search}%");
        }

        if ($request->filled('date')) {
            $query->whereDate('created_at', $request->date);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $sort = $request->input('sort', 'newest');
        if ($sort === 'oldest') {
            $query->orderBy('created_at', 'asc');
        } else {
            $query->orderByDesc('created_at');
        }

        $transactions = $query->paginate(10);

        return response()->json($transactions);
    }

    /**
     * Single transaction detail — strictly validates ownership.
     */
    public function transactionDetail(Request $request, $idOrInvoice)
    {
        $customer = $request->user();

        $transaction = Transaction::with(['details.menu.category', 'table', 'cashier'])
            ->where(function ($q) use ($idOrInvoice) {
                $q->where('id', $idOrInvoice)
                    ->orWhere('invoice_code', $idOrInvoice);
            })
            ->firstOrFail();

        if ((int) $transaction->customer_id !== (int) $customer->id) {
            return response()->json([
                'message' => 'Akses ditolak. Anda hanya dapat melihat riwayat transaksi milik Anda sendiri.',
            ], 403);
        }

        return response()->json($transaction);
    }

    /**
     * Customer self-checkout with server-side loyalty discount calculation.
     */
    public function checkout(Request $request, LoyaltyService $loyaltyService)
    {
        $request->validate([
            'table_id' => 'nullable|exists:tables,id',
            'tipe_pesanan' => 'required|in:dine-in,take-away',
            'metode_bayar' => 'required|in:cash,qris,debit',
            'uang_bayar' => 'nullable|numeric|min:0',
            'catatan' => 'nullable|string|max:500',
            'items' => 'required|array|min:1',
            'items.*.menu_id' => 'required|exists:menus,id',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.catatan' => 'nullable|string|max:255',
        ]);

        return DB::transaction(function () use ($request, $loyaltyService) {
            $customer = User::lockForUpdate()->findOrFail($request->user()->id);

            $now = Carbon::now();
            $invoiceCode = 'INV-' . $now->format('Ymd') . '-' . strtoupper(substr(uniqid(), -5));

            $subtotalHarga = 0.0;
            $preparedDetails = [];

            foreach ($request->items as $item) {
                $menu = Menu::lockForUpdate()->findOrFail($item['menu_id']);

                if (!$menu->is_active) {
                    abort(422, "Menu {$menu->nama_menu} sedang tidak tersedia.");
                }

                if ($menu->stok_tersedia < $item['qty']) {
                    abort(422, "Stok untuk {$menu->nama_menu} tidak mencukupi (tersisa: {$menu->stok_tersedia}).");
                }

                $lineSubtotal = round((float) $menu->harga * (int) $item['qty'], 2);
                $subtotalHarga += $lineSubtotal;

                $menu->decrement('stok_tersedia', $item['qty']);

                $preparedDetails[] = [
                    'menu_id' => $menu->id,
                    'qty' => (int) $item['qty'],
                    'harga_satuan' => $menu->harga,
                    'subtotal' => $lineSubtotal,
                    'catatan' => $item['catatan'] ?? null,
                ];
            }

            // Compute loyalty discount strictly on backend
            $discount = $loyaltyService->calculateDiscount($customer, $subtotalHarga);
            $totalHarga = $discount['total_harga'];

            $uangBayar = (float) ($request->uang_bayar ?? $totalHarga);
            if ($request->metode_bayar !== 'cash') {
                $uangBayar = $totalHarga;
            } elseif ($uangBayar < $totalHarga) {
                abort(422, 'Jumlah uang bayar kurang dari total pembayaran setelah diskon.');
            }

            $uangKembalian = max(0, round($uangBayar - $totalHarga, 2));

            $transaction = Transaction::create([
                'invoice_code' => $invoiceCode,
                'user_id' => null,
                'customer_id' => $customer->id,
                'table_id' => ($request->tipe_pesanan === 'dine-in') ? $request->table_id : null,
                'customer_name' => $customer->name,
                'tipe_pesanan' => $request->tipe_pesanan,
                'subtotal_harga' => $subtotalHarga,
                'discount_percentage' => $discount['discount_percentage'],
                'discount_amount' => $discount['discount_amount'],
                'loyalty_tier_name' => $discount['tier_name'],
                'total_harga' => $totalHarga,
                'metode_bayar' => $request->metode_bayar,
                'uang_bayar' => $uangBayar,
                'uang_kembalian' => $uangKembalian,
                'status' => 'completed',
                'catatan' => $request->catatan ?: 'Pesanan Pelanggan Online',
            ]);

            foreach ($preparedDetails as $detail) {
                $detail['transaction_id'] = $transaction->id;
                TransactionDetail::create($detail);
            }

            if ($request->tipe_pesanan === 'dine-in' && $request->table_id) {
                $table = RestaurantTable::find($request->table_id);
                if ($table) {
                    $table->status = 'terisi';
                    $table->save();
                }
            }

            $updatedCustomer = $loyaltyService->recordCompletedTransaction($customer, $totalHarga);
            $loyaltySummary = $loyaltyService->getCustomerLoyaltySummary($updatedCustomer);

            return response()->json([
                'message' => 'Pesanan berhasil diproses',
                'data' => $transaction->load(['table', 'details.menu']),
                'loyalty' => $loyaltySummary,
            ], 201);
        });
    }
}
