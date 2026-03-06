fetch('https://backend-gules-one-87.vercel.app/api/orders?status=health')
  .then(r => r.json())
  .then(data => {
    console.log('🔍 Health Check Result:');
    console.log(JSON.stringify(data, null, 2));
    
    if (data.status === 'ok') {
      console.log('\n✅ Supabase está acessível!');
      console.log('\nAgora testando POST...');
      
      // Test POST
      const order = {
        customerName: 'Test Order',
        customerPhone: '11999999999',
        street: 'Rua',
        number: '123',
        neighborhood: 'Bairro',
        paymentMethod: 'card',
        items: [{id: 1, name: 'Item', quantity: 1, price: 10}],
        subtotal: 10,
        deliveryFee: 5,
        discount: 0,
        total: 15
      };
      
      return fetch('https://backend-gules-one-87.vercel.app/api/orders', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(order)
      }).then(r => r.json());
    } else {
      console.log('\n❌ Supabase não está acessível:', data.message);
      process.exit(1);
    }
  })
  .then(data => {
    if (data && data.id) {
      console.log('✅ Pedido criado com sucesso!');
      console.log('ID:', data.id);
      console.log('Status:', data.status);
    } else {
      console.log('❌ Erro ao criar pedido:');
      console.log(JSON.stringify(data, null, 2));
    }
  })
  .catch(err => {
    console.error('❌ Erro:', err.message);
    process.exit(1);
  });
