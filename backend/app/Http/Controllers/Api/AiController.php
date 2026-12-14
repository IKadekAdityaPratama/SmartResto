<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AiService;
use Illuminate\Http\Request;

class AiController extends Controller
{
    protected AiService $aiService;

    public function __construct(AiService $aiService)
    {
        $this->aiService = $aiService;
    }

    public function upsell(Request $request)
    {
        $request->validate([
            'menu_ids' => 'required|array|min:1',
            'menu_ids.*' => 'integer',
        ]);

        $recommendation = $this->aiService->getUpsellRecommendation($request->input('menu_ids'));

        return response()->json([
            'success' => $recommendation !== null,
            'data' => $recommendation,
        ]);
    }

    public function recommendMenu(Request $request)
    {
        $request->validate([
            'query' => 'required|string|min:2|max:300',
        ], [
            'query.required' => 'Silakan masukkan keinginan makanan atau minuman Anda.',
            'query.min' => 'Pertanyaan minimal 2 karakter.',
        ]);

        $userQuery = (string) ($request->input('query') ?? $request->query('query', ''));
        $result = $this->aiService->recommendMenuFromQuery($userQuery);

        return response()->json([
            'success' => true,
            'data' => $result,
        ]);
    }
}
