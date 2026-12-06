<?php

namespace App\Services;

use App\Models\AiRecommendationLog;
use App\Models\Menu;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiService
{
    protected ?string $apiKey;
    protected string $geminiModel;

    public function __construct()
{
    $this->apiKey = config('services.gemini.key');
    $this->geminiModel = config('services.gemini.model', 'gemini-3.8-flash');
}

    /**
     * Build configured HTTP client for Gemini API requests.
     */
    protected function geminiHttpClient(int $timeout)
{
    $verifySsl = (bool) config('services.gemini.verify_ssl', true);

    return Http::withHeaders([
        'Content-Type' => 'application/json',
        'x-goog-api-key' => $this->apiKey,
    ])
        ->withOptions(['verify' => $verifySsl])
        ->timeout($timeout);
}

    /**
     * AI Upselling: Recommends an item to accompany current cart items
     */
    public function getUpsellRecommendation(array $cartMenuIds): ?array
    {
        if (empty($cartMenuIds)) {
            return null;
        }

        // 1. Database-driven co-occurrence analysis:
        // Find transactions that contain any of the cart items
        $matchingTransactionIds = TransactionDetail::whereIn('menu_id', $cartMenuIds)
            ->pluck('transaction_id')
            ->unique();

        // Count what other items were purchased together in those transactions
        $coOccurrences = TransactionDetail::whereIn('transaction_id', $matchingTransactionIds)
            ->whereNotIn('menu_id', $cartMenuIds)
            ->selectRaw('menu_id, COUNT(*) as freq')
            ->groupBy('menu_id')
            ->orderByDesc('freq')
            ->get();

        $recommendedMenu = null;
        $confidencePercentage = 75;

        if ($coOccurrences->isNotEmpty()) {
            $topCandidateId = $coOccurrences->first()->menu_id;
            $recommendedMenu = Menu::with('category')->find($topCandidateId);
            $totalOccurrences = $matchingTransactionIds->count();
            if ($totalOccurrences > 0) {
                $confidencePercentage = min(95, max(60, round(($coOccurrences->first()->freq / $totalOccurrences) * 100)));
            }
        }

        // Fallback: If no co-occurrence found yet, recommend a favorite drink or dessert
        if (!$recommendedMenu) {
            $recommendedMenu = Menu::with('category')
                ->where('is_active', true)
                ->whereNotIn('id', $cartMenuIds)
                ->whereHas('category', function ($q) {
                    $q->whereIn('tipe', ['minuman', 'dessert', 'snack']);
                })
                ->orderByDesc('is_favorite')
                ->first();
        }

        if (!$recommendedMenu) {
            return null;
        }

        $cartMenus = Menu::whereIn('id', $cartMenuIds)->pluck('nama_menu')->toArray();
        $cartNames = implode(', ', $cartMenus);

        // 2. AI Reasoning: Use Gemini if key is provided, otherwise dynamic intelligent template
        $reasoning = "{$confidencePercentage}% pelanggan yang memesan {$cartNames} juga memesan {$recommendedMenu->nama_menu}!";

        if (!empty($this->apiKey)) {
            try {
                $prompt = "Kamu adalah sistem AI Upselling pintar di restoran SmartResto. "
                    . "Pelanggan saat ini memiliki pesanan di kasir: [{$cartNames}]. "
                    . "Sistem data merekomendasikan menu pendamping: '{$recommendedMenu->nama_menu}' ({$recommendedMenu->category->nama_kategori}). "
                    . "Buatkan 1 kalimat persuasif singkat & ramah untuk kasir menawarkan menu ini ke pelanggan (maksimal 20 kata).";

                $response = $this->geminiHttpClient(30)
                    ->post("https://generativelanguage.googleapis.com/v1beta/models/{$this->geminiModel}:generateContent", [
                        'contents' => [
                            ['parts' => [['text' => $prompt]]]
                        ]
                    ]);

                if ($response->successful()) {
                    $resJson = $response->json();
                    $aiText = $resJson['candidates'][0]['content']['parts'][0]['text'] ?? null;
                    if ($aiText) {
                        $reasoning = trim($aiText);
                    }
                } else {
                    Log::warning('Gemini API upselling HTTP error: ' . $response->status() . ' ' . $response->body());
                }
            } catch (\Exception $e) {
                Log::warning('Gemini API upselling error, fallback used: ' . $e->getMessage());
            }
        }

        // 3. Log to AI recommendations log
        AiRecommendationLog::create([
            'transaction_id' => null,
            'context_type' => 'pos_upsell',
            'prompt' => "Cart: {$cartNames}",
            'input_items' => $cartMenuIds,
            'recommended_items' => [$recommendedMenu->id],
            'ai_response' => $reasoning,
            'was_accepted' => false,
        ]);

        return [
            'menu' => $recommendedMenu,
            'confidence' => $confidencePercentage,
            'reasoning' => $reasoning,
            'cart_items' => $cartNames,
        ];
    }

    /**
     * AI Natural Language Menu Recommender for public catalog
     */
    public function recommendMenuFromQuery(string $userQuery): array
    {
        $allMenus = Menu::with('category')->where('is_active', true)->get();

        $menuListText = $allMenus->map(function ($m) {
            return "ID: {$m->id} | Nama: {$m->nama_menu} | Kategori: {$m->category->nama_kategori} ({$m->category->tipe}) | Harga: Rp {$m->harga} | Deskripsi: {$m->deskripsi}";
        })->implode("\n");

        $recommendedIds = [];
        $aiChefNote = "";

        // If Gemini API is available, ask Gemini to parse and match
        if (!empty($this->apiKey)) {
            try {
                $prompt = "Kamu adalah Sommelier & Chef Cerdas di restoran SmartResto. "
                    . "Pengguna mencari rekomendasi makanan/minuman dengan bahasa santai: \"{$userQuery}\".\n\n"
                    . "Berikut adalah daftar menu yang tersedia di restoran kami:\n{$menuListText}\n\n"
                    . "Tugasmu:\n"
                    . "1. Pilih 1 sampai 3 ID menu yang paling relevan dengan keinginan pelanggan.\n"
                    . "2. Berikan alasan chef yang membangkitkan selera dalam 2-3 kalimat hangat.\n"
                    . "Kembalikan HANYA format JSON valid tanpa markdown fence berikut:\n"
                    . "{\"recommended_ids\": [id1, id2], \"reasoning\": \"Penjelasan hangat chef...\"}";

                $response = $this->geminiHttpClient(30)
                    ->post("https://generativelanguage.googleapis.com/v1beta/models/{$this->geminiModel}:generateContent", [
                        'contents' => [
                            ['parts' => [['text' => $prompt]]]
                        ]
                    ]);

                if ($response->successful()) {
                    $resJson = $response->json();
                    $rawText = $resJson['candidates'][0]['content']['parts'][0]['text'] ?? '';
                    // Clean possible markdown json wrapper
                    $cleanJson = preg_replace('/^```(?:json)?\s*|\s*```$/m', '', trim($rawText));
                    $parsed = json_decode($cleanJson, true);
                    if ($parsed && isset($parsed['recommended_ids'])) {
                        $recommendedIds = (array) $parsed['recommended_ids'];
                        $aiChefNote = $parsed['reasoning'] ?? '';
                    }
                } else {
                    Log::warning('Gemini API recommendMenu HTTP error: ' . $response->status() . ' ' . $response->body());
                }
            } catch (\Exception $e) {
                Log::warning('Gemini API recommendMenu error, fallback used: ' . $e->getMessage());
            }
        }

        // Fallback or validation: If no AI results or offline, use smart keyword scoring
        if (empty($recommendedIds)) {
            $keywords = array_filter(explode(' ', strtolower($userQuery)), fn($w) => strlen($w) > 2);
            $scores = [];

            foreach ($allMenus as $menu) {
                $score = 0;
                $haystack = strtolower("{$menu->nama_menu} {$menu->deskripsi} {$menu->category->nama_kategori} {$menu->category->tipe}");

                foreach ($keywords as $kw) {
                    if (str_contains($haystack, $kw)) {
                        $score += 3;
                    }
                }

                // Intent matching keywords
                if (str_contains(strtolower($userQuery), 'pedas') && str_contains($haystack, 'matah') || str_contains($haystack, 'pedas')) {
                    $score += 5;
                }
                if ((str_contains(strtolower($userQuery), 'segar') || str_contains(strtolower($userQuery), 'haus') || str_contains(strtolower($userQuery), 'minum')) && $menu->category->tipe === 'minuman') {
                    $score += 5;
                }
                if ((str_contains(strtolower($userQuery), 'manis') || str_contains(strtolower($userQuery), 'penutup')) && ($menu->category->tipe === 'dessert' || str_contains($haystack, 'manis') || str_contains($haystack, 'cake'))) {
                    $score += 5;
                }
                if (str_contains(strtolower($userQuery), 'murah') && $menu->harga <= 30000) {
                    $score += 4;
                }
                if (str_contains(strtolower($userQuery), 'kenyang') && $menu->category->tipe === 'makanan') {
                    $score += 4;
                }
                if (str_contains(strtolower($userQuery), 'kopi') && str_contains($haystack, 'kopi')) {
                    $score += 6;
                }

                if ($score > 0) {
                    $scores[$menu->id] = $score;
                }
            }

            arsort($scores);
            $recommendedIds = array_slice(array_keys($scores), 0, 3);

            // If query is totally random or didn't match, pick top favorite menus
            if (empty($recommendedIds)) {
                $recommendedIds = $allMenus->where('is_favorite', true)->take(3)->pluck('id')->toArray();
            }

            $matchedNames = $allMenus->whereIn('id', $recommendedIds)->pluck('nama_menu')->toArray();
            $aiChefNote = "Berdasarkan selera Anda (\"{$userQuery}\"), Chef merekomendasikan " . implode(', ', $matchedNames) . " yang diracik khusus untuk memanjakan lidah Anda!";
        }

        $menus = Menu::with('category')->whereIn('id', $recommendedIds)->get();

        AiRecommendationLog::create([
            'transaction_id' => null,
            'context_type' => 'catalog_search',
            'prompt' => $userQuery,
            'input_items' => null,
            'recommended_items' => $recommendedIds,
            'ai_response' => $aiChefNote,
            'was_accepted' => false,
        ]);

        return [
            'query' => $userQuery,
            'menus' => $menus,
            'reasoning' => $aiChefNote,
        ];
    }
}
