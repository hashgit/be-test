import { DocumentClient } from './dynamodb';
import { GetCommand, PutCommand, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';

export const getPayment = async (paymentId: string): Promise<Payment | null> => {
    const result = await DocumentClient.send(
        new GetCommand({
            TableName: 'PaymentsTable',
            Key: { paymentId },
        })
    );

    return (result.Item as Payment) || null;
};

export const listPayments = async (exclusiveStartKey?: Record<string, any>): Promise<{
    items: Payment[];
    lastEvaluatedKey?: Record<string, any>;
}> => {
    const result = await DocumentClient.send(
        new ScanCommand({
            TableName: 'PaymentsTable',
            ExclusiveStartKey: exclusiveStartKey,
        })
    );

    return {
        items: (result.Items as Payment[]) || [],
        lastEvaluatedKey: result.LastEvaluatedKey,
    };
};

export const listPaymentsByCurrency = async (
    currency: string,
    exclusiveStartKey?: Record<string, any>
): Promise<{
    items: Payment[];
    lastEvaluatedKey?: Record<string, any>;
}> => {
    console.log(`Querying payments with currency: ${currency}`);
    const result = await DocumentClient.send(
        new QueryCommand({
            TableName: 'PaymentsTable',
            IndexName: 'CurrencyIndex',
            KeyConditionExpression: 'currency = :currency',
            ExpressionAttributeValues: {
                ':currency': currency,
            },
            ExclusiveStartKey: exclusiveStartKey,
        })
    );

    return {
        items: (result.Items as Payment[]) || [],
        lastEvaluatedKey: result.LastEvaluatedKey,
    };
};

export const createPayment = async (payment: PaymentInput): Promise<string> => {
    const paymentId = uuidv4();
    await DocumentClient.send(
        new PutCommand({
            TableName: 'PaymentsTable',
            Item: { paymentId, ...payment },
        })
    );

    return paymentId;
};

export type Payment = {
    id: string;
    amount: number;
    currency: string;
};

export type PaymentInput = Omit<Payment, 'id'>;