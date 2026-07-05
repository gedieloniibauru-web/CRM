<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OpportunityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'client_id' => ['required', 'integer', Rule::exists('clients', 'id')],
            'stage_id' => ['required', 'integer', Rule::exists('pipeline_stages', 'id')],
            'owner_id' => ['required', 'integer', Rule::exists('users', 'id')],
            'title' => ['required', 'string', 'max:255'],
            'origin' => ['nullable', 'string', 'max:255'],
            'estimated_value' => ['required', 'numeric', 'min:0'],
            'status' => ['required', Rule::in(['open', 'won', 'lost'])],
            'closed_at' => ['nullable', 'date'],
        ];
    }
}
