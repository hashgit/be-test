import * as cdk from 'aws-cdk-lib';
import { Cors, GatewayResponse, JsonSchemaType, LambdaIntegration, Model, RequestValidator, ResponseType, RestApi } from 'aws-cdk-lib/aws-apigateway';
import { AttributeType, Table } from 'aws-cdk-lib/aws-dynamodb';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';

export class BeTestStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        // Dynamo DB table
        const paymentsTable = new Table(this, 'PaymentsTable', {
            tableName: 'PaymentsTable',
            partitionKey: { name: 'paymentId', type: AttributeType.STRING },
        });

        // Add GSI for currency-based queries
        paymentsTable.addGlobalSecondaryIndex({
            indexName: 'CurrencyIndex',
            partitionKey: { name: 'currency', type: AttributeType.STRING },
            sortKey: { name: 'paymentId', type: AttributeType.STRING },
        });

        // API
        const paymentsApi = new RestApi(this, 'ofxPaymentsChallenge', {
            defaultCorsPreflightOptions: {
                allowOrigins: Cors.ALL_ORIGINS,
                allowMethods: Cors.ALL_METHODS,
            },
        });
        const paymentsResource = paymentsApi.root.addResource('payments');
        const specificPaymentResource = paymentsResource.addResource('{id}');

        // Request validation model
        const paymentInputModel = new Model(this, 'PaymentInputModel', {
            restApi: paymentsApi,
            modelName: 'PaymentInput',
            contentType: 'application/json',
            schema: {
                type: JsonSchemaType.OBJECT,
                properties: {
                    amount: {
                        type: JsonSchemaType.NUMBER,
                        minimum: 0.01
                    },
                    currency: {
                        type: JsonSchemaType.STRING,
                        pattern: '^[A-Z]{3}$'
                    }
                },
                required: ['amount', 'currency'],
                additionalProperties: false
            }
        });

        // Request validator
        const requestValidator = new RequestValidator(this, 'PaymentRequestValidator', {
            restApi: paymentsApi,
            validateRequestBody: true,
            validateRequestParameters: false,
        });

        // Functions
        const createPaymentFunction = this.createLambda('createPayment', 'src/createPayment.ts');
        paymentsTable.grantWriteData(createPaymentFunction);
        paymentsResource.addMethod('POST', new LambdaIntegration(createPaymentFunction), {
            requestValidator: requestValidator,
            requestModels: {
                'application/json': paymentInputModel
            }
        });

        const getPaymentFunction = this.createLambda('getPayment', 'src/getPayment.ts');
        paymentsTable.grantReadData(getPaymentFunction);
        specificPaymentResource.addMethod('GET', new LambdaIntegration(getPaymentFunction));

        const listPaymentsFunction = this.createLambda('listPayments', 'src/listPayments.ts');
        paymentsTable.grantReadData(listPaymentsFunction);
        
        // Grant explicit permissions to query the GSI
        listPaymentsFunction.addToRolePolicy(new PolicyStatement({
            actions: ['dynamodb:Query'],
            resources: [`${paymentsTable.tableArn}/index/*`],
        }));
        
        paymentsResource.addMethod('GET', new LambdaIntegration(listPaymentsFunction));

        // Custom gateway response for validation errors
        new GatewayResponse(this, 'BadRequestBodyResponse', {
            restApi: paymentsApi,
            type: ResponseType.BAD_REQUEST_BODY,
            statusCode: '422',
            responseHeaders: {
                'Content-Type': "'application/json'"
            },
            templates: {
                'application/json': '{"error": "Validation failed", "message": "$context.error.validationErrorString"}'
            }
        });
    }

    createLambda = (name: string, path: string) => {
        return new NodejsFunction(this, name, {
            functionName: name,
            runtime: Runtime.NODEJS_16_X,
            entry: path,
        });
    };
}
