const BASE_URL = 'http://16.171.195.147';

async function simulateLogins(count) {
    console.log(`🚀 Simulating ${count} concurrent login attempts...`);
    const promises = [];
    for (let i = 0; i < count; i++) {
        promises.push(
            fetch(`${BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: `test-${i}@example.com`,
                    password: 'password123'
                })
            }).then(res => ({ status: res.status, ok: res.ok }))
                .catch(err => ({ status: 'error', ok: false, message: err.message }))
        );
    }
    const results = await Promise.all(promises);
    const statusCounts = results.reduce((acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
    }, {});
    console.log('Login Results:', statusCounts);
    return results;
}

async function simulateProductUpdates(count) {
    let productId = '1';
    try {
        const productsRes = await fetch(`${BASE_URL}/api/products`);
        const data = await productsRes.json();
        const products = data.products || data; // handle different return formats
        if (products && products.length > 0) {
            productId = products[0].id;
        }
    } catch (err) {
        console.warn('Could not fetch products, using ID 1');
    }

    console.log(`🚀 Simulating ${count} simultaneous product updates for ID ${productId}...`);
    const promises = [];
    for (let i = 0; i < count; i++) {
        promises.push(
            fetch(`${BASE_URL}/api/products/${productId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: `Updated Product ${i}`,
                    price: 10 + i
                })
            }).then(res => ({ status: res.status, ok: res.ok }))
                .catch(err => ({ status: 'error', ok: false, message: err.message }))
        );
    }
    const results = await Promise.all(promises);
    const statusCounts = results.reduce((acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
    }, {});
    console.log('Product Update Results:', statusCounts);
    return results;
}

async function simulateStripeWebhooks(count) {
    console.log(`🚀 Simulating ${count} parallel Stripe webhooks...`);
    const promises = [];
    for (let i = 0; i < count; i++) {
        promises.push(
            fetch(`${BASE_URL}/api/webhooks/stripe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'stripe-signature': 't=123,v1=abc'
                },
                body: JSON.stringify({
                    id: `evt_${i}`,
                    type: 'checkout.session.completed',
                    data: { object: { id: `cs_${i}` } }
                })
            }).then(res => ({ status: res.status, ok: res.ok }))
                .catch(err => ({ status: 'error', ok: false, message: err.message }))
        );
    }
    const results = await Promise.all(promises);
    const statusCounts = results.reduce((acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
    }, {});
    console.log('Webhook Results:', statusCounts);
    return results;
}

async function runStressTest() {
    console.log('--- STARTING STRESS SIMULATION @ ' + new Date().toISOString() + ' ---');
    await simulateLogins(100);
    await simulateProductUpdates(50);
    await simulateStripeWebhooks(20);
    console.log('--- STRESS SIMULATION COMPLETE @ ' + new Date().toISOString() + ' ---');
}

runStressTest().catch(console.error);
