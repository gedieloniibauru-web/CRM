<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_id' => $this->client_id,
            'client' => new ClientResource($this->whenLoaded('client')),
            'opportunity_id' => $this->opportunity_id,
            'opportunity' => new OpportunityResource($this->whenLoaded('opportunity')),
            'amount' => $this->amount,
            'due_date' => $this->due_date,
            'status' => $this->status,
            'payment_method' => $this->payment_method,
            'paid_at' => $this->paid_at,
            'payment_transactions' => PaymentTransactionResource::collection(
                $this->whenLoaded('paymentTransactions')
            ),
            'created_at' => $this->created_at,
        ];
    }
}
