<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InteractionRequest extends FormRequest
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
            'opportunity_id' => ['nullable', 'integer', Rule::exists('opportunities', 'id')],
            'type' => ['required', Rule::in(['email', 'call', 'meeting', 'note'])],
            'description' => ['required', 'string'],
            'occurred_at' => ['required', 'date'],
        ];
    }
}
