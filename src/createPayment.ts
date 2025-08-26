import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { z } from 'zod';
import { buildResponse, parseInput } from './lib/apigateway';
import { createPayment } from './lib/payments';

const PaymentInputSchema = z.object({
    amount: z.number().positive('Amount must be positive'),
    currency: z.string().length(3, 'Currency must be 3 characters').regex(/^[A-Z]{3}$/, 'Currency must be uppercase'),
});

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    console.log('Received event:', JSON.stringify(event, null, 2));
    
    try {
        const rawPayment = parseInput(event.body || '{}');
        console.log('Parsed payment input:', rawPayment);
        
        const payment = PaymentInputSchema.parse(rawPayment);
        const paymentId = await createPayment(payment);

        console.log('Payment created with ID:', paymentId);
        return buildResponse(201, { result: paymentId });
    } catch (error) {
        console.log('Caught error in handler:', error);
        if (error instanceof z.ZodError) {
            console.error('Validation error:', error.issues);
            return buildResponse(422, { error: 'Validation failed', details: error.issues });
        }
        console.error('Unexpected error:', error);
        return buildResponse(500, { error: 'Internal server error' });
    }
};
