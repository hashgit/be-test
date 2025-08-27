import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { buildResponse } from './lib/apigateway';
import { listPayments, listPaymentsByCurrency } from './lib/payments';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const currency = event.queryStringParameters?.currency;
    const exclusiveStartKey = event.queryStringParameters?.exclusiveStartKey 
        ? JSON.parse(decodeURIComponent(event.queryStringParameters.exclusiveStartKey))
        : undefined;
    
    const result = currency 
        ? await listPaymentsByCurrency(currency, exclusiveStartKey)
        : await listPayments(exclusiveStartKey);
        
    return buildResponse(200, { 
        data: result.items,
        ...(result.lastEvaluatedKey && { lastEvaluatedKey: result.lastEvaluatedKey })
    });
};
