import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { buildResponse, parseInput } from './lib/apigateway';
import { createPayment, Payment, PaymentInput } from './lib/payments';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    console.log('Received event:', JSON.stringify(event, null, 2));
    const payment = parseInput(event.body || '{}') as PaymentInput;

    console.log('Parsed payment input:', payment);
    const paymentId = await createPayment(payment);

    console.log('Payment created with ID:', paymentId);
    return buildResponse(201, { result: paymentId });
};
