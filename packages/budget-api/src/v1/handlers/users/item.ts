import { Context, APIGatewayProxyResult, APIGatewayEvent } from 'aws-lambda';
import { getAuthorizedUser, updateUserRecord } from '../../../managers/dynamodb';
import { UserRecord } from '../../../types';
import { hashPassword } from '../../../utils/hash';

export const putHandler = async (event: APIGatewayEvent, context: Context): Promise<APIGatewayProxyResult> => {
  console.log(`Event: ${JSON.stringify(event, null, 2)}`);

  const email = event.pathParameters?.email || '';
  const userRecord: UserRecord = JSON.parse(event.body || '{}');
  const hashedCurrentPassword = await hashPassword(userRecord.password);
  const hashedNewPassword = await hashPassword(userRecord.newPassword!);

  try {
    const authorizedUser = await getAuthorizedUser(email, hashedCurrentPassword);
    if (!authorizedUser) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Username and/or password incorrect' }),
      };
    }

    await updateUserRecord(authorizedUser.guid, email, hashedNewPassword);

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
