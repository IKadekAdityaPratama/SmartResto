<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\LoyaltyService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class CustomerAuthController extends Controller
{
    public function register(Request $request, LoyaltyService $loyaltyService)
    {
        $normalizedPhone = preg_replace('/\D+/', '', (string) $request->input('phone', ''));

        $validator = Validator::make([
            'name' => $request->input('name'),
            'phone' => $normalizedPhone,
            'password' => $request->input('password'),
            'password_confirmation' => $request->input('password_confirmation'),
        ], [
            'name' => 'required|string|max:100',
            'phone' => 'required|string|min:8|max:15|unique:users,phone',
            'password' => 'required|string|min:6|confirmed',
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'phone.required' => 'Nomor telepon wajib diisi.',
            'phone.min' => 'Nomor telepon minimal 8 digit.',
            'phone.max' => 'Nomor telepon maksimal 15 digit.',
            'phone.unique' => 'Nomor telepon sudah terdaftar.',
            'password.required' => 'Password wajib diisi.',
            'password.min' => 'Password minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $defaultTier = $loyaltyService->resolveTierForStats(0, 0);

        $customer = User::create([
            'name' => trim($request->name),
            'email' => null,
            'phone' => $normalizedPhone,
            'password' => Hash::make($request->password),
            'role' => 'customer',
            'is_active' => true,
            'total_transactions' => 0,
            'total_spent' => 0,
            'loyalty_tier_id' => $defaultTier?->id,
        ]);

        $customer->load('loyaltyTier');
        $token = $customer->createToken('customer-token')->plainTextToken;

        return response()->json([
            'message' => 'Registrasi pelanggan berhasil',
            'user' => $this->formatCustomerPayload($customer),
            'token' => $token,
        ], 201);
    }

    public function login(Request $request, LoyaltyService $loyaltyService)
    {
        $request->validate([
            'phone' => 'required|string',
            'password' => 'required|string',
        ], [
            'phone.required' => 'Nomor telepon wajib diisi.',
            'password.required' => 'Password wajib diisi.',
        ]);

        $normalizedPhone = preg_replace('/\D+/', '', (string) $request->phone);

        $customer = User::where('phone', $normalizedPhone)
            ->where('role', 'customer')
            ->first();

        if (!$customer || !Hash::check($request->password, $customer->password)) {
            throw ValidationException::withMessages([
                'phone' => ['Nomor telepon atau password tidak sesuai.'],
            ]);
        }

        if (!$customer->is_active) {
            return response()->json([
                'message' => 'Akun pelanggan dinonaktifkan. Hubungi administrator.',
            ], 403);
        }

        // Ensure tier is synced
        $loyaltyService->getCustomerLoyaltySummary($customer);
        $customer->load('loyaltyTier');

        $token = $customer->createToken('customer-token')->plainTextToken;

        return response()->json([
            'message' => 'Login pelanggan berhasil',
            'user' => $this->formatCustomerPayload($customer),
            'token' => $token,
        ]);
    }

    public function profile(Request $request)
    {
        $customer = $request->user()->load('loyaltyTier');

        return response()->json([
            'user' => $this->formatCustomerPayload($customer),
        ]);
    }

    public function updateProfile(Request $request)
    {
        $customer = $request->user();

        $request->validate([
            'name' => 'required|string|max:100',
            'password' => 'nullable|string|min:6|confirmed',
        ]);

        $data = [
            'name' => trim($request->name),
        ];

        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $customer->update($data);
        $customer->load('loyaltyTier');

        return response()->json([
            'message' => 'Profil pelanggan berhasil diperbarui',
            'user' => $this->formatCustomerPayload($customer),
        ]);
    }

    private function formatCustomerPayload(User $customer): array
    {
        return [
            'id' => $customer->id,
            'name' => $customer->name,
            'email' => $customer->email,
            'phone' => $customer->phone,
            'role' => $customer->role,
            'is_active' => $customer->is_active,
            'total_transactions' => (int) $customer->total_transactions,
            'total_spent' => (float) $customer->total_spent,
            'loyalty_tier_id' => $customer->loyalty_tier_id,
            'loyalty_tier' => $customer->loyaltyTier,
            'created_at' => $customer->created_at,
        ];
    }
}
