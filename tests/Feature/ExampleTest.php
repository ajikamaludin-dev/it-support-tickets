<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_home_page_returns_200(): void
    {
        $this->withoutVite();
        $response = $this->get('/');
        $response->assertStatus(200);
    }

    public function test_spa_fallback_works(): void
    {
        $this->withoutVite();
        $response = $this->get('/tickets/123');
        $response->assertStatus(200);
    }
}
