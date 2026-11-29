import { scrypt } from 'node:crypto';
import { Context, APIGatewayProxyResult, APIGatewayEvent } from 'aws-lambda';
import { getAuthorizedUser } from '../../../../managers/dynamodb';
import { hashPassword } from '../../../../utils/hash';

export const getHandler = async (event: APIGatewayEvent, context: Context): Promise<APIGatewayProxyResult> => {
  console.log(`Event: ${JSON.stringify(event, null, 2)}`);
  console.log(`Context: ${JSON.stringify(context, null, 2)}`);

  try {
    const budgetGuid = event.requestContext.authorizer?.lambda.budgetGuid;
    const user = JSON.parse(event.requestContext.authorizer?.lambda.user);

    return {
      statusCode: 200,
      body: JSON.stringify({user: user, budgetGuid}),
    };
  } catch (err) {
    console.error(err);
  }
  
  return {
    statusCode: 403,
    body: '',
  };
};

export const postHandler = async (event: APIGatewayEvent, context: Context): Promise<APIGatewayProxyResult> => {
  console.log(`Context: ${JSON.stringify(context, null, 2)}`);

  try {
    const username = event.body ? JSON.parse(event.body).username : null;
    const password = event.body ? await hashPassword(JSON.parse(event.body).password) : '';
    
    // Hash the password
    // If the username and password are valid, return a JWT token, user info, and budgetGuid
    if (await getAuthorizedUser(username, password)) {
      const budgetGuid = event.requestContext.authorizer?.lambda.budgetGuid;
      const user = JSON.parse(event.requestContext.authorizer?.lambda.user);

      return {
        statusCode: 200,
        body: JSON.stringify({user: user, budgetGuid}),
      };
    }

    return {
      statusCode: 403,
      body: '',
    };
  } catch (err) {
    console.error(err);
  }
  
  return {
    statusCode: 403,
    body: '',
  };
};
