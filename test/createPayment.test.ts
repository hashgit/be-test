import * as payments from '../src/lib/payments';
import { handler } from '../src/createPayment';
import { APIGatewayProxyEvent } from 'aws-lambda';

describe('When the user creates a new payment', () => {
    it('Creates a payment with generated ID and returns the ID.', async () => {
        const mockPaymentId = 'generated-uuid-123';
        const paymentInput = {
            currency: 'AUD',
            amount: 2000,
        };
        
        const createPaymentMock = jest.spyOn(payments, 'createPayment').mockResolvedValueOnce(mockPaymentId);

        const result = await handler({
            body: JSON.stringify(paymentInput),
        } as unknown as APIGatewayProxyEvent);

        expect(result.statusCode).toBe(201);
        expect(JSON.parse(result.body)).toEqual({ result: mockPaymentId });

        expect(createPaymentMock).toHaveBeenCalledWith(paymentInput);
    });
});

afterEach(() => {
    jest.resetAllMocks();
});