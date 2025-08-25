import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { getPayment } from './lib/payments';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    console.log('Received event:', JSON.stringify(event, null, 2));
    const paymentId = event.pathParameters?.id;
    
    if (!paymentId) {
        console.error('Payment ID is missing');
        return {
            statusCode: 400,
            body: JSON.stringify({ error: 'Payment ID is required' }),
        };
    }

    const payment = await getPayment(paymentId);
    
    if (!payment) {
        console.error(`Payment not found for ID: ${paymentId}`);
        return {
            statusCode: 404,
            body: JSON.stringify({ error: 'Payment not found' }),
        };
    }

    console.log('Payment found:', JSON.stringify(payment, null, 2));
    return {
        statusCode: 200,
        body: JSON.stringify(payment),
    };
};
