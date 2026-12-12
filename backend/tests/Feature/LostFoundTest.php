<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LostFoundTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        $user->api_token = 'test-token-' . $user->id;
        $user->save();

        return ['Authorization' => 'Bearer ' . $user->api_token];
    }

    public function test_student_can_register_and_login(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test Student',
            'email' => 'student@test.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'student',
        ]);

        $response->assertStatus(201);
        $response->assertJsonStructure(['token', 'user']);
        $this->assertEquals('student', $response->json('user.role'));
    }

    public function test_student_cannot_register_as_admin(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test Admin',
            'email' => 'admin@test.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'admin',
        ]);

        $response->assertStatus(422);
    }

    public function test_student_can_login(): void
    {
        User::factory()->create([
            'email' => 'student@test.com',
            'password' => bcrypt('password123'),
            'role' => 'student',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'student@test.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(200);
        $response->assertJsonStructure(['token']);
    }

    public function test_student_can_create_listing(): void
    {
        $user = User::factory()->create(['role' => 'student']);
        $headers = $this->authHeaders($user);

        $response = $this->withHeaders($headers)
            ->postJson('/api/items', [
                'type' => 'lost',
                'title' => 'Lost Student ID',
                'description' => 'Lost my student ID near the library.',
                'category' => 'id_card',
                'location' => 'Library',
                'contact_email' => 'student@test.com',
                'contact_phone' => '+63 912 345 6789',
            ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('items', [
            'title' => 'Lost Student ID',
            'status' => 'open',
        ]);
    }

    public function test_student_cannot_access_admin_routes(): void
    {
        $user = User::factory()->create(['role' => 'student']);
        $headers = $this->authHeaders($user);

        $response = $this->withHeaders($headers)
            ->getJson('/api/admin/stats');

        $response->assertStatus(403);
    }

    public function test_admin_can_access_admin_routes(): void
    {
        $user = User::factory()->create(['role' => 'admin']);
        $headers = $this->authHeaders($user);

        $response = $this->withHeaders($headers)
            ->getJson('/api/admin/stats');

        $response->assertStatus(200);
    }

    public function test_student_can_submit_claim(): void
    {
        $owner = User::factory()->create(['role' => 'student']);
        $claimer = User::factory()->create(['role' => 'student']);
        $headers = $this->authHeaders($claimer);

        $item = Item::factory()->create([
            'user_id' => $owner->id,
            'status' => 'open',
        ]);

        $response = $this->withHeaders($headers)
            ->postJson('/api/claims', [
                'item_id' => $item->id,
                'message' => 'I believe this is my item.',
            ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('claims', [
            'item_id' => $item->id,
            'user_id' => $claimer->id,
            'status' => 'pending',
        ]);
    }

    public function test_student_cannot_claim_own_item(): void
    {
        $user = User::factory()->create(['role' => 'student']);
        $headers = $this->authHeaders($user);

        $item = Item::factory()->create([
            'user_id' => $user->id,
            'status' => 'open',
        ]);

        $response = $this->withHeaders($headers)
            ->postJson('/api/claims', [
                'item_id' => $item->id,
                'message' => 'I claim my own item.',
            ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_resolve_item(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $headers = $this->authHeaders($admin);

        $item = Item::factory()->create(['status' => 'open']);

        $response = $this->withHeaders($headers)
            ->putJson("/api/admin/items/{$item->id}/resolve", [
                'status' => 'resolved',
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('items', [
            'id' => $item->id,
            'status' => 'resolved',
        ]);
    }

    public function test_public_can_browse_items(): void
    {
        Item::factory()->count(3)->create(['status' => 'open']);

        $response = $this->getJson('/api/items');

        $response->assertStatus(200);
        $response->assertJsonStructure(['data']);
    }
}
