import { Context, APIGatewayProxyResult, APIGatewayEvent } from 'aws-lambda';
import { getAuthorizedUser, updateUserRecord } from '../../../managers/dynamodb';
import { UserRecord } from '../../../types';
import { hashPassword } from '../../../utils/hash';

export const putHandler = async (event: APIGatewayEvent, context: Context): Promise<APIGatewayProxyResult> => {
  console.log(`Event: ${JSON.stringify(event, null, 2)}`);

  const email = event.pathParameters?.email || '';
  const userRecord: UserRecord = JSON.parse(event.body || '{}');
  const hashedPassword = await hashPassword(userRecord.password);

  try {
    const authorizedUser = await getAuthorizedUser(email, hashedPassword);
    if (!authorizedUser) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'User not found' }),
      };
    }

    await updateUserRecord(authorizedUser.guid, email, hashedPassword);

    return {
      statusCode: 200,
      body: JSON.stringify({}),
    };
  } catch (err) {
    console.error(err);

    return {
      statusCode: 500,
      body: JSON.stringify({err}),
    };
  }
};
