<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\RestaurantTable;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats()
    {
        $today = Carbon::today();
        $startOfMonth = Carbon::now()->startOfMonth();

        // 1. Total revenue & orders today
        $todayRevenue = Transaction::whereDate('created_at', $today)
            ->where('status', 'completed')
            ->sum('total_harga');

        $todayOrdersCount = Transaction::whereDate('created_at', $today)
            ->where('status', 'completed')
            ->count();

        // 2. Month revenue & orders
        $monthRevenue = Transaction::where('created_at', '>=', $startOfMonth)
            ->where('status', 'completed')
            ->sum('total_harga');

        $monthOrdersCount = Transaction::where('created_at', '>=', $startOfMonth)
            ->where('status', 'completed')
            ->count();

        // 3. Top selling menus
        $topMenus = TransactionDetail::select('menu_id', DB::raw('SUM(qty) as total_sold'), DB::raw('SUM(subtotal) as total_revenue'))
            ->with('menu.category')
            ->groupBy('menu_id')
            ->orderByDesc('total_sold')
            ->take(5)
            ->get();

        // 4. Daily revenue chart for the last 7 days
        $dailySales = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            $dayLabel = $date->translatedFormat('D, d M');
            $revenue = Transaction::whereDate('created_at', $date)
                ->where('status', 'completed')
                ->sum('total_harga');
            $orders = Transaction::whereDate('created_at', $date)
                ->where('status', 'completed')
                ->count();

            $dailySales[] = [
                'date' => $date->format('Y-m-d'),
                'label' => $dayLabel,
                'revenue' => (float) $revenue,
                'orders' => $orders,
            ];
        }

        // 5. Payment method distribution
        $paymentMethods = Transaction::select('metode_bayar', DB::raw('COUNT(*) as count'), DB::raw('SUM(total_harga) as total'))
            ->where('status', 'completed')
            ->groupBy('metode_bayar')
            ->get();

        // 6. Table status summary
        $totalTables = RestaurantTable::count();
        $occupiedTables = RestaurantTable::where('status', 'terisi')->count();
        $reservedTables = RestaurantTable::where('status', 'reservasi')->count();
        $emptyTables = RestaurantTable::where('status', 'kosong')->count();

        // 7. Recent transactions
        $recentTransactions = Transaction::with(['cashier', 'table', 'details.menu'])
            ->orderByDesc('created_at')
            ->take(6)
            ->get();

        return response()->json([
            'today_revenue' => (float) $todayRevenue,
            'today_orders' => $todayOrdersCount,
            'month_revenue' => (float) $monthRevenue,
            'month_orders' => $monthOrdersCount,
            'top_menus' => $topMenus,
            'daily_sales' => $dailySales,
            'payment_methods' => $paymentMethods,
            'tables' => [
                'total' => $totalTables,
                'occupied' => $occupiedTables,
                'reserved' => $reservedTables,
                'empty' => $emptyTables,
                'occupancy_rate' => $totalTables > 0 ? round(($occupiedTables / $totalTables) * 100) : 0,
            ],
            'recent_transactions' => $recentTransactions,
        ]);
    }
}
