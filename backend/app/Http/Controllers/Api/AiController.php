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

        $recommendation = $this->aiService->getUpsellRecommendation($request->menu_ids);

        return response()->json([
            'success' => $recommendation !== null,
            'data' => $recommendation,
        ]);
    }

    public function recommendMenu(Request $request)
    {
        $request->validate([
            'query' => 'required|string|max:300',
        ]);

        $result = $this->aiService->recommendMenuFromQuery($request->query('query', $request->input('query')));

        return response()->json([
            'success' => true,
            'data' => $result,
        ]);
    }
}
