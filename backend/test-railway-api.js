const railwayAPIKey = 'b7a27fc8-f4be-4e05-885f-21a80df011ac';
const query = 'query { me { id email } }';

fetch('https://api.railway.app/graphql', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${railwayAPIKey}`
  },
  body: JSON.stringify({ query })
})
  .then(r => r.json())
  .then(d => {
    console.log('Railway API Response:', JSON.stringify(d, null, 2));
  })
  .catch(e => console.log('Error:', e.message));
