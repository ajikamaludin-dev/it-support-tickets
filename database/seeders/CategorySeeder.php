<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Network', 'slug' => 'network', 'color' => '#3b82f6'],
            ['name' => 'Hardware', 'slug' => 'hardware', 'color' => '#ef4444'],
            ['name' => 'Software', 'slug' => 'software', 'color' => '#22c55e'],
            ['name' => 'Email', 'slug' => 'email', 'color' => '#f59e0b'],
            ['name' => 'Account Access', 'slug' => 'account-access', 'color' => '#8b5cf6'],
            ['name' => 'Other', 'slug' => 'other', 'color' => '#6b7280'],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
