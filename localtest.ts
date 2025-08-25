import { getPayment, createPayment } from './src/lib/payments';

async function testGetPayment() {
    try {
        console.log('Calling getPayment with ID: 123');
        const payment = await getPayment('e0aba724-0e20-4c50-b71c-6b71e78b41e0');
        console.log('Result:', payment);
    } catch (error) {
        console.error('Error:', error);
    }
}

async function testCreatePayment() {
    try {
        console.log('Creating a new payment');
        const paymentInput = {
            amount: 1500,
            currency: 'USD'
        };
        const paymentId = await createPayment(paymentInput);
        console.log('Created payment with ID:', paymentId);
    } catch (error) {
        console.error('Error creating payment:', error);
    }
}

async function runTests() {
    // await testCreatePayment();
    await testGetPayment();
}

runTests();