<?php

namespace App\Services;

use App\Http\Resources\MenuResource;
use App\Models\AiRecommendationLog;
use App\Models\Menu;
use App\Models\TransactionDetail;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AiService
{
    protected ?string $apiKey;
    protected string $geminiModel;

    public function __construct()
    {
        $this->apiKey = config('services.gemini.key');
        $this->geminiModel = config('services.gemini.model', 'gemini-2.5-flash') ?: 'gemini-2.5-flash';
    }

    /**
     * Build configured HTTP client for Gemini API requests.
     */
    protected function geminiHttpClient(int $timeout = 20)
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
     * AI Upselling: Recommends an active companion menu not already in the cart.
     */
    public function getUpsellRecommendation(array $cartMenuIds): ?array
    {
        $cartMenuIds = array_values(array_unique(array_map('intval', $cartMenuIds)));
        if (empty($cartMenuIds)) {
            return null;
        }

        // 1. Database-driven co-occurrence analysis
        $matchingTransactionIds = TransactionDetail::whereIn('menu_id', $cartMenuIds)
            ->pluck('transaction_id')
            ->unique();

        $recommendedMenu = null;
        $confidencePercentage = null;

        if ($matchingTransactionIds->isNotEmpty()) {
            $coOccurrences = TransactionDetail::whereIn('transaction_id', $matchingTransactionIds)
                ->whereNotIn('menu_id', $cartMenuIds)
                ->selectRaw('menu_id, COUNT(*) as freq')
                ->groupBy('menu_id')
                ->orderByDesc('freq')
                ->get();

            $totalOccurrences = $matchingTransactionIds->count();

            foreach ($coOccurrences as $candidate) {
                $menu = Menu::with('category')
                    ->where('id', $candidate->menu_id)
                    ->where('is_active', true)
                    ->where('stok_tersedia', '>', 0)
                    ->first();

                if ($menu) {
                    $recommendedMenu = $menu;
                    $confidencePercentage = $totalOccurrences > 0
                        ? (int) min(99, max(1, round(($candidate->freq / $totalOccurrences) * 100)))
                        : null;
                    break;
                }
            }
        }

        // 2. Fallback: Recommend an active favorite drink, dessert, or snack not in cart
        if (!$recommendedMenu) {
            $recommendedMenu = Menu::with('category')
                ->where('is_active', true)
                ->where('stok_tersedia', '>', 0)
                ->whereNotIn('id', $cartMenuIds)
                ->whereHas('category', function ($q) {
                    $q->whereIn('tipe', ['minuman', 'dessert', 'snack']);
                })
                ->orderByDesc('is_favorite')
                ->first();
        }

        // Last resort: any active menu not in cart
        if (!$recommendedMenu) {
            $recommendedMenu = Menu::with('category')
                ->where('is_active', true)
                ->where('stok_tersedia', '>', 0)
                ->whereNotIn('id', $cartMenuIds)
                ->orderByDesc('is_favorite')
                ->first();
        }

        if (!$recommendedMenu) {
            return null;
        }

        $cartMenus = Menu::whereIn('id', $cartMenuIds)->pluck('nama_menu')->toArray();
        $cartNames = implode(', ', $cartMenus);

        // 3. Natural Indonesian reasoning (only mention % when backed by real transaction data)
        if ($confidencePercentage !== null) {
            $reasoning = "{$confidencePercentage}% transaksi dengan {$cartNames} juga memesan {$recommendedMenu->nama_menu}.";
        } else {
            $reasoning = "Lengkapi pesanan {$cartNames} Anda dengan {$recommendedMenu->nama_menu} yang segar dan pas dinikmati bersama!";
        }

        if (!empty($this->apiKey)) {
            try {
                $categoryName = $recommendedMenu->category?->nama_kategori ?? 'Menu';
                $prompt = "Kamu adalah sistem AI Upselling di restoran SmartResto. "
                    . "Pelanggan sedang memesan: [{$cartNames}]. "
                    . "Menu pendamping yang direkomendasikan: '{$recommendedMenu->nama_menu}' ({$categoryName}). "
                    . "Buatkan 1 kalimat persuasif singkat dan ramah dalam bahasa Indonesia untuk kasir menawarkan menu ini (maksimal 20 kata, tanpa tanda kutip).";

                $response = $this->geminiHttpClient(20)
                    ->post("https://generativelanguage.googleapis.com/v1beta/models/{$this->geminiModel}:generateContent", [
                        'contents' => [
                            ['parts' => [['text' => $prompt]]],
                        ],
                    ]);

                if ($response->successful()) {
                    $resJson = $response->json();
                    $aiText = $resJson['candidates'][0]['content']['parts'][0]['text'] ?? null;
                    if (is_string($aiText) && trim($aiText) !== '') {
                        $reasoning = trim($aiText, " \t\n\r\0\x0B\"'");
                    }
                } else {
                    Log::warning('Gemini API upselling HTTP error', [
                        'status' => $response->status(),
                        'body' => $response->body(),
                    ]);
                }
            } catch (\Throwable $e) {
                Log::warning('Gemini API upselling error, fallback used: ' . $e->getMessage());
            }
        }

        // 4. Log recommendation safely
        $this->safeLog('pos_upsell', "Cart: {$cartNames}", $cartMenuIds, [$recommendedMenu->id], $reasoning);

        $formattedMenu = (new MenuResource($recommendedMenu))->resolve();

        return [
            'menu' => $formattedMenu,
            'confidence' => $confidencePercentage,
            'reasoning' => $reasoning,
            'cart_items' => $cartNames,
        ];
    }

    /**
     * AI Natural Language Menu Recommender for public catalog.
     */
    public function recommendMenuFromQuery(string $userQuery): array
    {
        $cleanQuery = trim($userQuery);
        $allMenus = Menu::with('category')
            ->where('is_active', true)
            ->where('stok_tersedia', '>', 0)
            ->get();

        if ($allMenus->isEmpty()) {
            $emptyNote = 'Mohon maaf, saat ini belum ada menu yang tersedia.';
            $this->safeLog('catalog_search', $cleanQuery, null, [], $emptyNote);

            return [
                'query' => $cleanQuery,
                'menus' => [],
                'reasoning' => $emptyNote,
                'source' => 'system',
            ];
        }

        $activeMenuIds = $allMenus->pluck('id')->map(fn ($id) => (int) $id)->all();
        $recommendedIds = [];
        $aiChefNote = '';
        $usedGemini = false;

        // 1. Try Gemini API when key is configured
        if (!empty($this->apiKey) && $cleanQuery !== '') {
            try {
                $menuListText = $allMenus->map(function ($m) {
                    $catName = $m->category?->nama_kategori ?? 'Umum';
                    $catType = $m->category?->tipe ?? 'makanan';
                    return "ID: {$m->id} | Nama: {$m->nama_menu} | Kategori: {$catName} ({$catType}) | Harga: Rp {$m->harga} | Deskripsi: {$m->deskripsi}";
                })->implode("\n");

                $prompt = "Kamu adalah Chef & Sommelier Cerdas di restoran SmartResto.\n"
                    . "Permintaan pelanggan: \"{$cleanQuery}\"\n\n"
                    . "Daftar menu yang TERSEDIA saat ini:\n{$menuListText}\n\n"
                    . "ATURAN WAJIB:\n"
                    . "1. Rekomendasikan HANYA dari daftar ID menu di atas (maksimal 3 menu, urutkan dari yang paling relevan).\n"
                    . "2. Jangan mengarang menu atau ID baru yang tidak ada di daftar.\n"
                    . "3. Jika permintaan pelanggan TIDAK relevan dengan menu yang tersedia (misalnya meminta masakan Jepang/Korea/Italia yang tidak ada di daftar, atau teks acak/tidak jelas), kembalikan \"recommended_ids\": [] dan jelaskan dengan sopan dalam bahasa Indonesia bahwa menu tersebut belum tersedia.\n"
                    . "4. Berikan alasan rekomendasi dalam bahasa Indonesia yang natural, singkat (1-2 kalimat).\n"
                    . "Kembalikan HANYA JSON valid dengan format:\n"
                    . "{\"recommended_ids\": [1, 2], \"reasoning\": \"Penjelasan singkat...\"}";

                $response = $this->geminiHttpClient(20)
                    ->post("https://generativelanguage.googleapis.com/v1beta/models/{$this->geminiModel}:generateContent", [
                        'contents' => [
                            ['parts' => [['text' => $prompt]]],
                        ],
                        'generationConfig' => [
                            'responseMimeType' => 'application/json',
                            'temperature' => 0.3,
                        ],
                    ]);

                if ($response->successful()) {
                    $resJson = $response->json();
                    $rawText = $resJson['candidates'][0]['content']['parts'][0]['text'] ?? '';
                    $cleanJson = preg_replace('/^```(?:json)?\s*|\s*```$/m', '', trim((string) $rawText));
                    $parsed = json_decode($cleanJson, true);

                    if (is_array($parsed) && array_key_exists('recommended_ids', $parsed)) {
                        $usedGemini = true;
                        $rawIds = is_array($parsed['recommended_ids']) ? $parsed['recommended_ids'] : [];

                        // Keep only valid active menu IDs, preserve order, max 3
                        $validatedIds = [];
                        foreach ($rawIds as $id) {
                            $intId = (int) $id;
                            if (in_array($intId, $activeMenuIds, true) && !in_array($intId, $validatedIds, true)) {
                                $validatedIds[] = $intId;
                            }
                            if (count($validatedIds) >= 3) {
                                break;
                            }
                        }

                        $recommendedIds = $validatedIds;
                        $aiChefNote = is_string($parsed['reasoning'] ?? null) ? trim($parsed['reasoning']) : '';
                    }
                } else {
                    Log::warning('Gemini API recommendMenu HTTP error', [
                        'status' => $response->status(),
                        'body' => $response->body(),
                    ]);
                }
            } catch (\Throwable $e) {
                Log::warning('Gemini API recommendMenu error, fallback used: ' . $e->getMessage());
            }
        }

        // 2. Smart Keyword & Intent Fallback when Gemini is unavailable or returned invalid response
        $source = $usedGemini ? 'gemini' : 'fallback';
        if (!$usedGemini) {
            $fallbackResult = $this->keywordFallbackRecommend($cleanQuery, $allMenus);
            $recommendedIds = $fallbackResult['ids'];
            $aiChefNote = $fallbackResult['reasoning'];
        } elseif (empty($recommendedIds) && $aiChefNote === '') {
            $aiChefNote = "Maaf, menu yang sesuai dengan permintaan \"{$cleanQuery}\" belum tersedia di SmartResto saat ini.";
        }

        // 3. Fetch menus preserving exact relevance order and format via MenuResource
        $menusById = $allMenus->keyBy('id');
        $orderedMenus = collect($recommendedIds)
            ->map(fn ($id) => $menusById->get($id))
            ->filter()
            ->values()
            ->map(fn ($menu) => (new MenuResource($menu))->resolve())
            ->all();

        // 4. Safe logging
        $this->safeLog('catalog_search', $cleanQuery, null, $recommendedIds, $aiChefNote);

        return [
            'query' => $cleanQuery,
            'menus' => $orderedMenus,
            'reasoning' => $aiChefNote,
            'source' => $source,
        ];
    }

    /**
     * Local keyword & intent matching fallback when Gemini API is unavailable.
     */
    protected function keywordFallbackRecommend(string $userQuery, $allMenus): array
    {
        $q = Str::lower(trim($userQuery));
        $tokens = array_values(array_filter(
            preg_split('/[\s,.;:!?]+/', $q) ?: [],
            fn ($w) => mb_strlen($w) >= 3
        ));

        $stopWords = [
            'saya', 'aku', 'mau', 'ingin', 'yang', 'ada', 'dan', 'untuk', 'dengan',
            'atau', 'rekomendasi', 'rekomendasikan', 'makanan', 'minuman', 'menu',
            'sedang', 'lagi', 'apakah', 'tolong', 'cari', 'carikan', 'makan', 'minum',
        ];
        $meaningfulTokens = array_values(array_diff($tokens, $stopWords));

        $intentMap = [
            'pedas' => ['keywords' => ['pedas', 'sambal', 'matah', 'geprek', 'cabai', 'rica', 'balado', 'spicy', 'level'], 'types' => ['makanan', 'snack']],
            'segar' => ['keywords' => ['segar', 'dingin', 'es', 'teh', 'jeruk', 'lemon', 'jus', 'juice', 'soda', 'squash', 'haus'], 'types' => ['minuman']],
            'haus' => ['keywords' => ['es', 'teh', 'jeruk', 'jus', 'soda', 'segar', 'dingin', 'air'], 'types' => ['minuman']],
            'minum' => ['keywords' => ['es', 'teh', 'kopi', 'jus', 'latte', 'coklat', 'matcha'], 'types' => ['minuman']],
            'manis' => ['keywords' => ['manis', 'dessert', 'cake', 'coklat', 'cokelat', 'puding', 'es krim', 'ice cream', 'brownies', 'tiramisu', 'aren', 'karamel'], 'types' => ['dessert', 'minuman', 'snack']],
            'dessert' => ['keywords' => ['dessert', 'cake', 'puding', 'es krim', 'ice cream', 'brownies', 'tiramisu', 'manis'], 'types' => ['dessert']],
            'penutup' => ['keywords' => ['dessert', 'cake', 'puding', 'es krim', 'brownies', 'tiramisu', 'manis'], 'types' => ['dessert']],
            'kopi' => ['keywords' => ['kopi', 'coffee', 'espresso', 'latte', 'americano', 'cappuccino', 'aren'], 'types' => ['minuman']],
            'kenyang' => ['keywords' => ['nasi', 'rice', 'burger', 'wagyu', 'ayam', 'steak', 'mie', 'pasta', 'bowl', 'porsi'], 'types' => ['makanan']],
            'mengenyangkan' => ['keywords' => ['nasi', 'rice', 'burger', 'wagyu', 'ayam', 'steak', 'mie', 'pasta', 'bowl'], 'types' => ['makanan']],
            'cemilan' => ['keywords' => ['snack', 'crispy', 'kentang', 'fries', 'goreng', 'renyah'], 'types' => ['snack']],
            'camilan' => ['keywords' => ['snack', 'crispy', 'kentang', 'fries', 'goreng', 'renyah'], 'types' => ['snack']],
        ];

        $isCheapIntent = str_contains($q, 'murah') || str_contains($q, 'terjangkau') || str_contains($q, 'hemat');

        // Detect foreign/unavailable cuisine keywords not in restaurant catalog
        $scores = [];
        foreach ($allMenus as $menu) {
            $score = 0;
            $catName = $menu->category?->nama_kategori ?? '';
            $catType = $menu->category?->tipe ?? '';
            $haystack = Str::lower("{$menu->nama_menu} {$menu->deskripsi} {$catName} {$catType}");

            // Direct meaningful keyword hits
            foreach ($meaningfulTokens as $token) {
                if (str_contains($haystack, $token)) {
                    $score += 5;
                }
            }

            // Intent matching (properly parenthesized!)
            foreach ($intentMap as $trigger => $rule) {
                if (str_contains($q, $trigger)) {
                    $hits = 0;
                    foreach ($rule['keywords'] as $kw) {
                        if (str_contains($haystack, $kw)) {
                            $hits++;
                            if ($hits >= 3) {
                                break;
                            }
                        }
                    }
                    if ($hits > 0) {
                        $score += 4 + ($hits * 2);
                    } elseif (in_array($catType, $rule['types'], true)) {
                        $score += 3;
                    }
                }
            }

            // Price intent: only boost affordable items if no conflicting unfulfilled keyword, or if cheap intent is explicit
            if ($isCheapIntent && (float) $menu->harga <= 30000) {
                $score += 4;
            }

            if ($score > 0) {
                $scores[$menu->id] = $score;
            }
        }

        // If user asked for a specific noun/cuisine (e.g., "jepang", "sushi", "pizza") that had 0 direct hits
        // and no general intent matched, return empty instead of irrelevant menus.
        if (empty($scores)) {
            return [
                'ids' => [],
                'reasoning' => "Maaf, menu yang sesuai dengan permintaan \"{$userQuery}\" belum tersedia di SmartResto saat ini. Coba kata kunci lain seperti pedas, kopi, minuman segar, dessert manis, atau menu murah.",
            ];
        }

        // Sort by score descending, then is_favorite descending, then lower price if cheap intent
        uksort($scores, function ($idA, $idB) use ($scores, $allMenus, $isCheapIntent) {
            if ($scores[$idA] !== $scores[$idB]) {
                return $scores[$idB] <=> $scores[$idA];
            }
            $menuA = $allMenus->firstWhere('id', $idA);
            $menuB = $allMenus->firstWhere('id', $idB);
            if ($isCheapIntent && $menuA && $menuB && (float) $menuA->harga !== (float) $menuB->harga) {
                return (float) $menuA->harga <=> (float) $menuB->harga;
            }
            return ((int) ($menuB?->is_favorite ?? 0)) <=> ((int) ($menuA?->is_favorite ?? 0));
        });

        $recommendedIds = array_slice(array_keys($scores), 0, 3);
        $matchedNames = collect($recommendedIds)
            ->map(fn ($id) => $allMenus->firstWhere('id', $id)?->nama_menu)
            ->filter()
            ->implode(', ');

        return [
            'ids' => $recommendedIds,
            'reasoning' => "Berdasarkan selera Anda (\"{$userQuery}\"), Chef merekomendasikan {$matchedNames} yang paling sesuai dari daftar menu kami.",
        ];
    }

    /**
     * Safely persist AI recommendation log without breaking API responses.
     */
    protected function safeLog(
        string $contextType,
        string $prompt,
        ?array $inputItems,
        array $recommendedItems,
        string $aiResponse
    ): void {
        try {
            AiRecommendationLog::create([
                'transaction_id' => null,
                'context_type' => $contextType,
                'prompt' => Str::limit($prompt, 1000, ''),
                'input_items' => $inputItems,
                'recommended_items' => array_values($recommendedItems),
                'ai_response' => $aiResponse,
                'was_accepted' => false,
            ]);
        } catch (\Throwable $e) {
            Log::warning('Failed to save AiRecommendationLog: ' . $e->getMessage());
        }
    }
}
