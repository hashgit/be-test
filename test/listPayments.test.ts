import * as payments from '../src/lib/payments';
import { handler } from '../src/listPayments';
import { APIGatewayProxyEvent } from 'aws-lambda';

describe('listPayments', () => {
    afterEach(() => {
        jest.resetAllMocks();
    });

    describe('without pagination', () => {
        it('should return payments without lastEvaluatedKey when no more pages', async () => {
            const mockPayments = [
                { id: '1', currency: 'USD', amount: 100 },
                { id: '2', currency: 'EUR', amount: 200 }
            ];

            const listPaymentsMock = jest.spyOn(payments, 'listPayments').mockResolvedValueOnce({
                items: mockPayments,
                lastEvaluatedKey: undefined
            });

            const result = await handler({
                queryStringParameters: null
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(200);
            const body = JSON.parse(result.body);
            expect(body.data).toEqual(mockPayments);
            expect(body.lastEvaluatedKey).toBeUndefined();
            expect(listPaymentsMock).toHaveBeenCalledWith(undefined);
        });

        it('should return payments with lastEvaluatedKey when more pages exist', async () => {
            const mockPayments = [
                { id: '1', currency: 'USD', amount: 100 }
            ];
            const mockLastKey = { paymentId: '1' };

            const listPaymentsMock = jest.spyOn(payments, 'listPayments').mockResolvedValueOnce({
                items: mockPayments,
                lastEvaluatedKey: mockLastKey
            });

            const result = await handler({
                queryStringParameters: null
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(200);
            const body = JSON.parse(result.body);
            expect(body.data).toEqual(mockPayments);
            expect(body.lastEvaluatedKey).toEqual(mockLastKey);
            expect(listPaymentsMock).toHaveBeenCalledWith(undefined);
        });
    });

    describe('with pagination', () => {
        it('should pass exclusiveStartKey to listPayments', async () => {
            const mockPayments = [
                { id: '2', currency: 'EUR', amount: 200 }
            ];
            const startKey = { paymentId: '1' };
            const encodedStartKey = encodeURIComponent(JSON.stringify(startKey));

            const listPaymentsMock = jest.spyOn(payments, 'listPayments').mockResolvedValueOnce({
                items: mockPayments,
                lastEvaluatedKey: undefined
            });

            const result = await handler({
                queryStringParameters: {
                    exclusiveStartKey: encodedStartKey
                }
            } as unknown as APIGatewayProxyEvent);

            expect(result.statusCode).toBe(200);
            const body = JSON.parse(result.body);
            expect(body.data).toEqual(mockPayments);
            expect(listPaymentsMock).toHaveBeenCalledWith(startKey);
        });
    });

    describe('listPaymentsByCurrency', () => {
        describe('without pagination', () => {
            it('should return payments filtered by currency without lastEvaluatedKey', async () => {
                const mockPayments = [
                    { id: '1', currency: 'USD', amount: 100 },
                    { id: '3', currency: 'USD', amount: 300 }
                ];

                const listPaymentsByCurrencyMock = jest.spyOn(payments, 'listPaymentsByCurrency').mockResolvedValueOnce({
                    items: mockPayments,
                    lastEvaluatedKey: undefined
                });

                const result = await handler({
                    queryStringParameters: {
                        currency: 'USD'
                    }
                } as unknown as APIGatewayProxyEvent);

                expect(result.statusCode).toBe(200);
                const body = JSON.parse(result.body);
                expect(body.data).toEqual(mockPayments);
                expect(body.lastEvaluatedKey).toBeUndefined();
                expect(listPaymentsByCurrencyMock).toHaveBeenCalledWith('USD', undefined);
            });

            it('should return payments filtered by currency with lastEvaluatedKey', async () => {
                const mockPayments = [
                    { id: '1', currency: 'EUR', amount: 100 }
                ];
                const mockLastKey = { currency: 'EUR', paymentId: '1' };

                const listPaymentsByCurrencyMock = jest.spyOn(payments, 'listPaymentsByCurrency').mockResolvedValueOnce({
                    items: mockPayments,
                    lastEvaluatedKey: mockLastKey
                });

                const result = await handler({
                    queryStringParameters: {
                        currency: 'EUR'
                    }
                } as unknown as APIGatewayProxyEvent);

                expect(result.statusCode).toBe(200);
                const body = JSON.parse(result.body);
                expect(body.data).toEqual(mockPayments);
                expect(body.lastEvaluatedKey).toEqual(mockLastKey);
                expect(listPaymentsByCurrencyMock).toHaveBeenCalledWith('EUR', undefined);
            });
        });

        describe('with pagination', () => {
            it('should pass currency and exclusiveStartKey to listPaymentsByCurrency', async () => {
                const mockPayments = [
                    { id: '2', currency: 'GBP', amount: 200 }
                ];
                const startKey = { currency: 'GBP', paymentId: '1' };
                const encodedStartKey = encodeURIComponent(JSON.stringify(startKey));

                const listPaymentsByCurrencyMock = jest.spyOn(payments, 'listPaymentsByCurrency').mockResolvedValueOnce({
                    items: mockPayments,
                    lastEvaluatedKey: undefined
                });

                const result = await handler({
                    queryStringParameters: {
                        currency: 'GBP',
                        exclusiveStartKey: encodedStartKey
                    }
                } as unknown as APIGatewayProxyEvent);

                expect(result.statusCode).toBe(200);
                const body = JSON.parse(result.body);
                expect(body.data).toEqual(mockPayments);
                expect(listPaymentsByCurrencyMock).toHaveBeenCalledWith('GBP', startKey);
            });
        });
    });
});