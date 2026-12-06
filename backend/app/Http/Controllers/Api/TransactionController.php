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

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with(['cashier', 'table', 'details.menu']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('date')) {
            $query->whereDate('created_at', $request->date);
        }

        if ($request->filled('tipe_pesanan')) {
            $query->where('tipe_pesanan', $request->tipe_pesanan);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('invoice_code', 'like', "%{$s}%")
                    ->orWhere('customer_name', 'like', "%{$s}%");
            });
        }

        $transactions = $query->orderByDesc('created_at')->paginate(20);

        return response()->json($transactions);
    }

    public function show($idOrInvoice)
    {
        $transaction = Transaction::with(['cashier', 'table', 'details.menu.category'])
            ->where('id', $idOrInvoice)
            ->orWhere('invoice_code', $idOrInvoice)
            ->firstOrFail();

        return response()->json($transaction);
    }

    public function store(Request $request, LoyaltyService $loyaltyService)
    {
        $request->validate([
            'table_id' => 'nullable|exists:tables,id',
            'customer_id' => 'nullable|exists:users,id',
            'customer_name' => 'required|string|max:100',
            'tipe_pesanan' => 'required|in:dine-in,take-away',
            'metode_bayar' => 'required|in:cash,qris,debit',
            'uang_bayar' => 'required|numeric|min:0',
            'catatan' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.menu_id' => 'required|exists:menus,id',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.catatan' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($request, $loyaltyService) {
            $now = Carbon::now();
            $invoiceCode = 'INV-' . $now->format('Ymd') . '-' . strtoupper(substr(uniqid(), -5));

            $subtotalHarga = 0;
            $preparedDetails = [];

            // Calculate subtotal and verify stock
            foreach ($request->items as $item) {
                $menu = Menu::lockForUpdate()->findOrFail($item['menu_id']);

                if ($menu->stok_tersedia < $item['qty']) {
                    throw new \Exception("Stok untuk {$menu->nama_menu} tidak mencukupi (tersisa: {$menu->stok_tersedia}).");
                }

                $subtotal = $menu->harga * $item['qty'];
                $subtotalHarga += $subtotal;

                // Decrement stock
                $menu->decrement('stok_tersedia', $item['qty']);

                $preparedDetails[] = [
                    'menu_id' => $menu->id,
                    'qty' => $item['qty'],
                    'harga_satuan' => $menu->harga,
                    'subtotal' => $subtotal,
                    'catatan' => $item['catatan'] ?? null,
                ];
            }

            $customer = null;
            if ($request->filled('customer_id')) {
                $customer = User::lockForUpdate()
                    ->where('id', $request->customer_id)
                    ->where('role', 'customer')
                    ->first();
            }

            $discount = $loyaltyService->calculateDiscount($customer, (float) $subtotalHarga);
            $totalHarga = $discount['total_harga'];

            $uangBayar = floatval($request->uang_bayar);
            if ($request->metode_bayar !== 'cash') {
                $uangBayar = $totalHarga;
            }
            $uangKembalian = max(0, $uangBayar - $totalHarga);

            // Create Transaction
            $transaction = Transaction::create([
                'invoice_code' => $invoiceCode,
                'user_id' => $request->user() ? $request->user()->id : null,
                'customer_id' => $customer?->id,
                'table_id' => ($request->tipe_pesanan === 'dine-in') ? $request->table_id : null,
                'customer_name' => $customer ? $customer->name : $request->customer_name,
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
                'catatan' => $request->catatan,
            ]);

            // Save Details
            foreach ($preparedDetails as $detail) {
                $detail['transaction_id'] = $transaction->id;
                TransactionDetail::create($detail);
            }

            // Update Table Status if Dine-In
            if ($request->tipe_pesanan === 'dine-in' && $request->table_id) {
                $table = RestaurantTable::find($request->table_id);
                if ($table) {
                    $table->status = 'terisi';
                    $table->save();
                }
            }

            if ($customer) {
                $loyaltyService->recordCompletedTransaction($customer, $totalHarga);
            }

            return response()->json([
                'message' => 'Transaksi berhasil diproses',
                'data' => $transaction->load(['cashier', 'customer', 'table', 'details.menu']),
            ], 201);
        });
    }
}
