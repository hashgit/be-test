import { DocumentClient } from './dynamodb';
import { GetCommand, PutCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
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

export const listPayments = async (): Promise<Payment[]> => {
    const result = await DocumentClient.send(
        new ScanCommand({
            TableName: 'PaymentsTable',
        })
    );

    return (result.Items as Payment[]) || [];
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