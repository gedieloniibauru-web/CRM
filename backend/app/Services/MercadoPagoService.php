<?php

namespace App\Services;

use App\Models\Invoice;
use MercadoPago\Client\Payment\PaymentClient;
use MercadoPago\Client\Preference\PreferenceClient;
use MercadoPago\MercadoPagoConfig;
use MercadoPago\Resources\Payment;
use MercadoPago\Resources\Preference;

class MercadoPagoService
{
    public function __construct()
    {
        MercadoPagoConfig::setAccessToken((string) config('services.mercadopago.access_token'));
    }

    public static function isConfigured(): bool
    {
        return filled(config('services.mercadopago.access_token'));
    }

    public function createCheckoutPreference(Invoice $invoice): Preference
    {
        $client = new PreferenceClient();

        return $client->create([
            'items' => [[
                'title' => "Fatura #{$invoice->id} - {$invoice->client->name}",
                'quantity' => 1,
                'currency_id' => 'BRL',
                'unit_price' => (float) $invoice->amount,
            ]],
            'external_reference' => (string) $invoice->id,
            'back_urls' => [
                'success' => config('app.frontend_url')."/invoices/{$invoice->id}?payment=success",
                'pending' => config('app.frontend_url')."/invoices/{$invoice->id}?payment=pending",
                'failure' => config('app.frontend_url')."/invoices/{$invoice->id}?payment=failure",
            ],
            'auto_return' => 'approved',
            'notification_url' => config('app.url').'/api/webhooks/mercadopago',
        ]);
    }

    public function getPayment(string $paymentId): Payment
    {
        return (new PaymentClient())->get($paymentId);
    }
}
