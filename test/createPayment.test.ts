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

    describe('validation', () => {
        it('should reject empty currency', async () => {
            const paymentInput = {
                amount: 1500,
                currency: ''
            };

            const result = await handler({
                body: JSON.stringify(paymentInput),
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(422);
            const body = JSON.parse(result.body);
            expect(body.error).toBe('Validation failed');
            expect(body.details).toHaveLength(2);
            expect(body.details[0].message).toBe('Currency must be 3 characters');
            expect(body.details[1].message).toBe('Currency must be uppercase');
        });

        it('should reject currency with wrong length', async () => {
            const paymentInput = {
                amount: 1500,
                currency: 'US'
            };

            const result = await handler({
                body: JSON.stringify(paymentInput),
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(422);
            const body = JSON.parse(result.body);
            expect(body.error).toBe('Validation failed');
            expect(body.details).toContainEqual(
                expect.objectContaining({
                    message: 'Currency must be 3 characters'
                })
            );
        });

        it('should reject lowercase currency', async () => {
            const paymentInput = {
                amount: 1500,
                currency: 'usd'
            };

            const result = await handler({
                body: JSON.stringify(paymentInput),
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(422);
            const body = JSON.parse(result.body);
            expect(body.error).toBe('Validation failed');
            expect(body.details).toContainEqual(
                expect.objectContaining({
                    message: 'Currency must be uppercase'
                })
            );
        });

        it('should reject non-letter currency', async () => {
            const paymentInput = {
                amount: 1500,
                currency: 'U$D'
            };

            const result = await handler({
                body: JSON.stringify(paymentInput),
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(422);
            const body = JSON.parse(result.body);
            expect(body.error).toBe('Validation failed');
            expect(body.details).toContainEqual(
                expect.objectContaining({
                    message: 'Currency must be uppercase'
                })
            );
        });

        it('should reject zero amount', async () => {
            const paymentInput = {
                amount: 0,
                currency: 'USD'
            };

            const result = await handler({
                body: JSON.stringify(paymentInput),
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(422);
            const body = JSON.parse(result.body);
            expect(body.error).toBe('Validation failed');
            expect(body.details).toContainEqual(
                expect.objectContaining({
                    message: 'Amount must be positive'
                })
            );
        });

        it('should reject negative amount', async () => {
            const paymentInput = {
                amount: -100,
                currency: 'USD'
            };

            const result = await handler({
                body: JSON.stringify(paymentInput),
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(422);
            const body = JSON.parse(result.body);
            expect(body.error).toBe('Validation failed');
            expect(body.details).toContainEqual(
                expect.objectContaining({
                    message: 'Amount must be positive'
                })
            );
        });

        it('should accept valid payment input', async () => {
            const mockPaymentId = 'valid-payment-id';
            const paymentInput = {
                amount: 1500,
                currency: 'EUR'
            };
            
            const createPaymentMock = jest.spyOn(payments, 'createPayment').mockResolvedValueOnce(mockPaymentId);

            const result = await handler({
                body: JSON.stringify(paymentInput),
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(201);
            const body = JSON.parse(result.body);
            expect(body.result).toBe(mockPaymentId);
            expect(createPaymentMock).toHaveBeenCalledWith(paymentInput);
        });
    });
});

afterEach(() => {
    jest.resetAllMocks();
});