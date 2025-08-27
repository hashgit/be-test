import { APIGatewayProxyEvent } from 'aws-lambda';
import { handler as getPayment } from './src/getPayment';
import { handler as createPayment } from './src/createPayment'
import { handler as listPayments } from './src/listPayments';

async function testGetPayment() {
    try {
        console.log('Calling getPayment with ID: 123');
        const payment = await getPayment({
            pathParameters: { id: '5eef0718-13ea-48e9-ba44-d3e55e3ec687' }
        } as unknown as APIGatewayProxyEvent);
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
        const result = await createPayment({
            body: JSON.stringify(paymentInput)
        } as unknown as APIGatewayProxyEvent);
        console.log('Response status:', result.statusCode);
        console.log('Response body:', result.body);
    } catch (error) {
        console.error('Error creating payment:', error);
    }
}

async function testListPayments(currency: string) {
    try {
        console.log(`Listing payments for currency: ${currency}`);
        const result = await listPayments({ queryStringParameters: { currency } } as unknown as APIGatewayProxyEvent);
        console.log('Response status:', result.statusCode);
        console.log('Response body:', result.body);
    } catch (error) {
        console.error('Error listing payments:', error);
    }
}

async function runTests() {
    // await testCreatePayment();
    // await testGetPayment();
    await testListPayments('USD');
}

runTests();