<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\PaymentTransaction;
use App\Services\MercadoPagoService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MercadoPagoWebhookController extends Controller
{
    /**
     * Handle asynchronous payment notifications from Mercado Pago.
     *
     * Always responds 200 (even on internal failure) so Mercado Pago does not
     * keep retrying a notification we already understood but couldn't act on;
     * failures are logged for manual follow-up instead.
     */
    public function handle(Request $request)
    {
        $type = $request->input('type', $request->query('type'));
        $paymentId = $request->input('data.id', $request->query('data.id', $request->query('id')));

        if ($type !== 'payment' || ! $paymentId) {
            return response()->json(['message' => 'ignored']);
        }

        if (! MercadoPagoService::isConfigured()) {
            Log::warning('Mercado Pago webhook received but integration is not configured.');

            return response()->json(['message' => 'ignored']);
        }

        try {
            $payment = (new MercadoPagoService())->getPayment((string) $paymentId);
        } catch (\Throwable $e) {
            Log::error('Mercado Pago webhook: failed to fetch payment.', [
                'payment_id' => $paymentId,
                'error' => $e->getMessage(),
            ]);

            return response()->json(['message' => 'error fetching payment']);
        }

        $invoice = Invoice::find($payment->external_reference);

        if (! $invoice) {
            Log::warning('Mercado Pago webhook: invoice not found for payment.', [
                'payment_id' => $payment->id,
                'external_reference' => $payment->external_reference,
            ]);

            return response()->json(['message' => 'invoice not found']);
        }

        PaymentTransaction::updateOrCreate(
            ['gateway' => 'mercadopago', 'gateway_payment_id' => (string) $payment->id],
            [
                'invoice_id' => $invoice->id,
                'status' => $payment->status,
                'raw_payload' => (array) $payment,
            ]
        );

        if ($payment->status === 'approved' && $invoice->status !== 'paid') {
            $invoice->update([
                'status' => 'paid',
                'payment_method' => $payment->payment_type_id,
                'paid_at' => now(),
            ]);
        }

        return response()->json(['message' => 'ok']);
    }
}
