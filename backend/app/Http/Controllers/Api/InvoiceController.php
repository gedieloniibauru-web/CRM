<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\InvoiceRequest;
use App\Http\Resources\InvoiceResource;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\PaymentTransaction;
use App\Services\MercadoPagoService;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('viewAny', Invoice::class);

        $query = Invoice::query()->with(['client', 'opportunity']);

        if (! $request->user()->hasAnyRole(['Admin', 'Gestor'])) {
            $query->whereHas('client', fn ($q) => $q->where('owner_id', $request->user()->id));
        }

        if ($clientId = $request->integer('client_id')) {
            $query->where('client_id', $clientId);
        }

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }

        $invoices = $query->latest()->paginate($request->integer('per_page', 15));

        return InvoiceResource::collection($invoices);
    }

    public function store(InvoiceRequest $request)
    {
        $client = Client::findOrFail($request->integer('client_id'));
        $this->authorize('view', $client);

        $invoice = Invoice::create([
            ...$request->validated(),
            'status' => 'pending',
        ]);

        return new InvoiceResource($invoice->load(['client', 'opportunity']));
    }

    public function show(Invoice $invoice)
    {
        $this->authorize('view', $invoice);

        return new InvoiceResource($invoice->load(['client', 'opportunity', 'paymentTransactions']));
    }

    public function update(InvoiceRequest $request, Invoice $invoice)
    {
        $this->authorize('update', $invoice);

        $invoice->update($request->validated());

        return new InvoiceResource($invoice->load(['client', 'opportunity']));
    }

    public function destroy(Invoice $invoice)
    {
        $this->authorize('delete', $invoice);

        $invoice->delete();

        return response()->json(null, 204);
    }

    public function cancel(Invoice $invoice)
    {
        $this->authorize('update', $invoice);

        if ($invoice->status === 'paid') {
            return response()->json(['message' => 'Não é possível cancelar uma fatura já paga.'], 422);
        }

        $invoice->update(['status' => 'cancelled']);

        return new InvoiceResource($invoice->load(['client', 'opportunity']));
    }

    public function checkout(Invoice $invoice)
    {
        $this->authorize('view', $invoice);

        if (! MercadoPagoService::isConfigured()) {
            return response()->json([
                'message' => 'Integração com Mercado Pago não configurada. Defina MERCADOPAGO_ACCESS_TOKEN no .env do backend.',
            ], 503);
        }

        if ($invoice->status !== 'pending' && $invoice->status !== 'overdue') {
            return response()->json(['message' => 'Esta fatura não está disponível para pagamento.'], 422);
        }

        $preference = (new MercadoPagoService())->createCheckoutPreference($invoice->load('client'));

        PaymentTransaction::create([
            'invoice_id' => $invoice->id,
            'gateway' => 'mercadopago',
            'gateway_payment_id' => $preference->id,
            'status' => 'preference_created',
            'raw_payload' => (array) $preference,
        ]);

        return response()->json(['checkout_url' => $preference->init_point]);
    }
}
