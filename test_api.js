const { spawn } = require('child_process');
const assert = require('assert');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

async function runTests() {
  console.log('Starting server...');
  const serverProcess = spawn('node', ['server.js']);

  // Wait for server to start
  await new Promise((resolve) => setTimeout(resolve, 1000));

  try {
    // Test 1: GET /users (list default users)
    console.log('Test 1: GET /users');
    const resGetUsers = await fetch(`${BASE_URL}/users`);
    assert.strictEqual(resGetUsers.status, 200);
    const users = await resGetUsers.json();
    assert.strictEqual(users.length, 2);
    assert.strictEqual(users[0].name, 'John Doe');
    assert.strictEqual(users[1].name, 'Jane Doe');
    console.log('✓ GET /users passed.');

    // Test 2: GET /users/1 (get user by ID)
    console.log('Test 2: GET /users/1');
    const resGetUser1 = await fetch(`${BASE_URL}/users/1`);
    assert.strictEqual(resGetUser1.status, 200);
    const user1 = await resGetUser1.json();
    assert.strictEqual(user1.name, 'John Doe');
    console.log('✓ GET /users/1 passed.');

    // Test 3: GET /users/999 (user not found)
    console.log('Test 3: GET /users/999');
    const resGetUser999 = await fetch(`${BASE_URL}/users/999`);
    assert.strictEqual(resGetUser999.status, 404);
    const errBody = await resGetUser999.json();
    assert.strictEqual(errBody.message, 'User not found');
    console.log('✓ GET /users/999 (404) passed.');

    // Test 4: POST /users (create new user)
    console.log('Test 4: POST /users');
    const resPostUser = await fetch(`${BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Alice Smith' })
    });
    assert.strictEqual(resPostUser.status, 201);
    const postResult = await resPostUser.json();
    assert.strictEqual(postResult.message, 'User created');
    assert.strictEqual(postResult.user.name, 'Alice Smith');
    const newUserId = postResult.user.id;
    assert.ok(newUserId);
    console.log('✓ POST /users passed.');

    // Test 5: GET /users (verify list contains new user)
    console.log('Test 5: Verify new user exists in list');
    const resGetUsers2 = await fetch(`${BASE_URL}/users`);
    const users2 = await resGetUsers2.json();
    assert.strictEqual(users2.length, 3);
    assert.ok(users2.some(u => u.id === newUserId && u.name === 'Alice Smith'));
    console.log('✓ List update verification passed.');

    // Test 6: DELETE /users/1 (delete default user)
    console.log('Test 6: DELETE /users/1');
    const resDeleteUser1 = await fetch(`${BASE_URL}/users/1`, {
      method: 'DELETE'
    });
    assert.strictEqual(resDeleteUser1.status, 200);
    const deleteResult = await resDeleteUser1.json();
    assert.strictEqual(deleteResult.message, 'User deleted');
    console.log('✓ DELETE /users/1 passed.');

    // Test 7: GET /users/1 (verify deleted user returns 404)
    console.log('Test 7: Verify deleted user returns 404');
    const resGetUser1AfterDelete = await fetch(`${BASE_URL}/users/1`);
    assert.strictEqual(resGetUser1AfterDelete.status, 404);
    console.log('✓ Verification of deleted user passed.');

    // Test 8: GET /users (verify user count is back to 2)
    console.log('Test 8: Verify user list has 2 users');
    const resGetUsers3 = await fetch(`${BASE_URL}/users`);
    const users3 = await resGetUsers3.json();
    assert.strictEqual(users3.length, 2);
    console.log('✓ Final count verification passed.');

    // Test 9: GET /non-existent-route (verify 404 route handling)
    console.log('Test 9: GET /non-existent-route');
    const resRouteNotFound = await fetch(`${BASE_URL}/invalid-route`);
    assert.strictEqual(resRouteNotFound.status, 404);
    const routeNotFoundBody = await resRouteNotFound.json();
    assert.strictEqual(routeNotFoundBody.message, 'Route not found');
    console.log('✓ Route not found verification passed.');

    console.log('\nAll tests passed successfully! 🎉');
  } catch (err) {
    console.error('Test run failed ❌', err);
    process.exitCode = 1;
  } finally {
    console.log('Stopping server...');
    serverProcess.kill();
  }
}

runTests();
