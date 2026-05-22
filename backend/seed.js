fetch('http://127.0.0.1:5050/api/auth/seed', {method:'POST'}).then(r=>r.json()).then(console.log);
