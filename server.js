const http = require('http');
const url = require('url');

let users = [
  { id: 1, name: 'John Doe' },
  { id: 2, name: 'Jane Doe' }
];

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Set Response Header
  res.setHeader('Content-Type', 'application/json');

  // Step 2: GET /users route
  if (pathname === '/users' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify(users));
  }
  // Step 3: GET /users/:id route
  else if (pathname.startsWith('/users/') && method === 'GET') {
    const id = parseInt(pathname.split('/')[2]); // Extract ID from URL
    const user = users.find(u => u.id === id);   // Find user by ID

    if (user) {
      res.writeHead(200);
      res.end(JSON.stringify(user)); // Return user if found
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ message: 'User not found' }));
    }
  }
  // Step 4: POST /users to create a user
  else if (pathname === '/users' && method === 'POST') {
    let body = '';

    // Collect data chunks
    req.on('data', chunk => {
      body += chunk;
    });

    // After full body is received
    req.on('end', () => {
      try {
        const newUser = JSON.parse(body);     // Parse JSON body
        if (!newUser.name) {
          res.writeHead(400);
          res.end(JSON.stringify({ message: 'Invalid payload: name is required' }));
          return;
        }
        newUser.id = Date.now();              // Assign unique ID
        users.push(newUser);                  // Add to users list
        res.writeHead(201);                   // Created
        res.end(JSON.stringify({ message: 'User created', user: newUser }));
      } catch (err) {
        res.writeHead(400);                   // Invalid JSON
        res.end(JSON.stringify({ message: 'Invalid JSON' }));
      }
    });
  }
  // Step 5: Add DELETE /users/:id to delete a user
  else if (pathname.startsWith('/users/') && method === 'DELETE') {
    const id = parseInt(pathname.split('/')[2]);      // Extract ID
    const index = users.findIndex(user => user.id === id); // Find index

    if (index !== -1) {
      users.splice(index, 1);                          // Remove user
      res.writeHead(200);
      res.end(JSON.stringify({ message: 'User deleted' }));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ message: 'User not found' }));
    }
  }
  // Step 6: Handle undefined routes
  else {
    res.writeHead(404);
    res.end(JSON.stringify({ message: 'Route not found' }));
  }
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
