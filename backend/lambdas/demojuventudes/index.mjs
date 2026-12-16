// demojuventudes — Lambda puente para StartChatContact de Amazon Connect (demo Juventudes GTO).
// Copia de mexibot-start-chat. Devuelve la respuesta en el formato que espera el widget Touchpoint:
//   { "data": { "startChatResult": <StartChatContactResponse>, "featurePermissions": {...} } }
import { ConnectClient, StartChatContactCommand } from "@aws-sdk/client-connect";

const REGION = process.env.REGION || "us-east-1";
const INSTANCE_ID = process.env.INSTANCE_ID;
const CONTACT_FLOW_ID = process.env.CONTACT_FLOW_ID;

const connect = new ConnectClient({ region: REGION });

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Credentials": true,
  "Access-Control-Allow-Headers":
    "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,POST",
  "Content-Type": "application/json",
};

const respond = (statusCode, body) => ({
  statusCode,
  headers: CORS,
  body: JSON.stringify(body),
});

export const handler = async (event) => {
  const method =
    event?.requestContext?.http?.method || event?.httpMethod || "POST";
  if (method === "OPTIONS") return respond(200, {});

  if (!INSTANCE_ID || !CONTACT_FLOW_ID) {
    console.error("[INIT ERROR] Faltan INSTANCE_ID o CONTACT_FLOW_ID");
    return respond(500, { data: { Error: "Server configuration error" } });
  }

  let body = {};
  try {
    if (event?.body) {
      body = typeof event.body === "string" ? JSON.parse(event.body) : event.body;
    }
  } catch {
    body = {};
  }

  const displayName = (
    body?.ParticipantDetails?.DisplayName ||
    body?.participantDetails?.displayName ||
    body?.name ||
    "Cliente"
  ).toString().slice(0, 60);

  const contactFlowId = body?.ContactFlowId || CONTACT_FLOW_ID;
  const instanceId = body?.InstanceId || INSTANCE_ID;

  const supportedTypes =
    body?.SupportedMessagingContentTypes || ["text/plain", "text/markdown"];

  try {
    const result = await connect.send(
      new StartChatContactCommand({
        InstanceId: instanceId,
        ContactFlowId: contactFlowId,
        Attributes: { customerName: displayName },
        ParticipantDetails: { DisplayName: displayName },
        SupportedMessagingContentTypes: supportedTypes,
      })
    );

    console.info("[OK] StartChatContact contactId:", result.ContactId);

    const featurePermissions = {
      MESSAGING_MARKDOWN: supportedTypes.includes("text/markdown"),
    };

    // Formato exacto que espera el widget Touchpoint / chat-ui-examples.
    return respond(200, {
      data: {
        startChatResult: {
          ContactId: result.ContactId,
          ParticipantId: result.ParticipantId,
          ParticipantToken: result.ParticipantToken,
          ContinuedFromContactArn: result.ContinuedFromContactArn,
        },
        featurePermissions,
      },
    });
  } catch (err) {
    console.error("[START CHAT ERROR]", err.name, err.message);
    return respond(500, { data: { Error: err.message } });
  }
};
