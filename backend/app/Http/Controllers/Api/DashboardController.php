<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Opportunity;
use App\Models\PipelineStage;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $scoped = ! $user->hasAnyRole(['Admin', 'Gestor']);
        $ownerId = $user->id;

        $opportunitiesQuery = Opportunity::query();
        if ($scoped) {
            $opportunitiesQuery->where('owner_id', $ownerId);
        }

        $won = (clone $opportunitiesQuery)->where('status', 'won')->count();
        $lost = (clone $opportunitiesQuery)->where('status', 'lost')->count();
        $closed = $won + $lost;

        $conversionRate = $closed > 0 ? round(($won / $closed) * 100, 1) : 0;

        $averageTicket = (clone $opportunitiesQuery)->where('status', 'won')->avg('estimated_value');

        $averageClosingDays = (clone $opportunitiesQuery)
            ->where('status', 'won')
            ->whereNotNull('closed_at')
            ->avg(DB::raw('DATEDIFF(closed_at, created_at)'));

        $months = collect(range(0, 5))->map(fn ($i) => Carbon::now()->subMonths($i)->format('Y-m'))->reverse()->values();

        $invoicesQuery = Invoice::query()->where('status', 'paid');
        if ($scoped) {
            $invoicesQuery->whereHas('client', fn ($q) => $q->where('owner_id', $ownerId));
        }

        $revenueRows = (clone $invoicesQuery)
            ->selectRaw("DATE_FORMAT(paid_at, '%Y-%m') as month, SUM(amount) as total")
            ->where('paid_at', '>=', Carbon::now()->subMonths(5)->startOfMonth())
            ->groupBy('month')
            ->pluck('total', 'month');

        $revenueByMonth = $months->map(fn ($month) => [
            'month' => $month,
            'total' => (float) ($revenueRows[$month] ?? 0),
        ]);

        $stagesQuery = PipelineStage::query()->orderBy('order')->withCount([
            'opportunities' => function ($q) use ($scoped, $ownerId) {
                if ($scoped) {
                    $q->where('owner_id', $ownerId);
                }
            },
        ]);

        $opportunitiesByStage = $stagesQuery->get()->map(fn ($stage) => [
            'stage' => $stage->name,
            'count' => $stage->opportunities_count,
        ]);

        return response()->json([
            'conversion_rate' => $conversionRate,
            'average_ticket' => round((float) $averageTicket, 2),
            'average_closing_days' => $averageClosingDays !== null ? round((float) $averageClosingDays, 1) : null,
            'total_revenue_period' => round((float) $revenueByMonth->sum('total'), 2),
            'revenue_by_month' => $revenueByMonth,
            'opportunities_by_stage' => $opportunitiesByStage,
        ]);
    }
}
