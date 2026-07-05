<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('invoices:mark-overdue')]
#[Description('Marca como atrasadas as faturas pendentes cuja data de vencimento ja passou')]
class MarkOverdueInvoices extends Command
{
    public function handle(): void
    {
        $count = Invoice::query()
            ->where('status', 'pending')
            ->whereDate('due_date', '<', now())
            ->update(['status' => 'overdue']);

        $this->info("{$count} fatura(s) marcada(s) como atrasada(s).");
    }
}
