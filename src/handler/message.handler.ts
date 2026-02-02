// debemos siempre preveer que el mensaje sea un JSON válido con cierto formato
// y que tenga las propiedades necesarias y tambien que sean como se esperan

import {
  websocketMessageSchema,
  type MessageParsed,
} from "../schema/websocket-message.schema";
import { partyService } from "../services/party.service"; // esta es la importacion de una instancia que ya esta creada
import type { WebSocketMessage, WebSocketResponse } from "../types";

const createErrorResponse = (message: string): WebSocketResponse => {
  return { type: "ERROR", payload: { message } };
};

// Handler especificos
// const message = { type: 'GET_PARTIES', payloaD: NULL }}
// socket.send(JSON.stringify(message))
export const handleGetParties = (): WebSocketResponse => {
  // para probarlo, en la consola del navegador
  return { type: "PARTIES_LIST", payload: partyService.getAll() };
};
const handleAddParty = (
  payload: MessageParsed["payload"]
): WebSocketResponse => {
  if (
    payload?.name === undefined ||
    payload?.color === undefined ||
    payload?.borderColor === undefined
  ) {
    return createErrorResponse(
      "Invalid payload: name, color and borderColor are required"
    );
  }

  const newParty = partyService.add(
    payload.name,
    payload.color,
    payload.borderColor
  );

  return { type: "PARTY_ADDED", payload: newParty };
};
const handleUpdateParty = (
  payload: MessageParsed["payload"]
): WebSocketResponse => {
  if (!payload?.id) {
    return createErrorResponse("Invalid payload: id is required");
  }

  const updatedParty = partyService.update(payload.id, {
    name: payload.name,
    color: payload.color,
    borderColor: payload.borderColor,
    votes: payload.votes,
  });

  if (!updatedParty) {
    return createErrorResponse(`Party with id ${payload.id} not found`);
  }

  return { type: "PARTY_UPDATED", payload: updatedParty };
};
const handleDeleteParty = (
  payload: MessageParsed["payload"]
): WebSocketResponse => {
  if (!payload?.id) {
    return createErrorResponse("Invalid payload: id is required");
  }
  const deletedParty = partyService.delete(payload.id);

  if (!deletedParty) {
    return createErrorResponse(`Party with id ${payload.id} not found`);
  }

  return {
    type: "PARTY_DELETED",
    payload: {
      id: payload.id,
    },
  };
};
const handleIncrementVotes = (
  payload: MessageParsed["payload"]
): WebSocketResponse => {
  if (!payload?.id) {
    return createErrorResponse("Invalid payload: id is required");
  }
  const incrementedParty = partyService.incrementVotes(payload.id);

  if (!incrementedParty) {
    return createErrorResponse(`Party with id ${payload.id} not found`);
  }

  return { type: "VOTES_UPDATED", payload: incrementedParty };
};

const handleDecrementVotes = (
  payload: MessageParsed["payload"]
): WebSocketResponse => {
  if (!payload?.id) {
    return createErrorResponse("Invalid payload: id is required");
  }
  const decrementedParty = partyService.decrementVotes(payload.id);
  if (!decrementedParty) {
    return createErrorResponse(`Party with id ${payload.id} not found`);
  }
  return { type: "VOTES_UPDATED", payload: decrementedParty };
};

// Handlers generales o controlador general, este delegara a los handlers especificos en caso de que sea necesario
export const handleMessage = (message: string): WebSocketResponse => {
  try {
    const jsonData: WebSocketMessage = JSON.parse(message);
    console.log({ payload: jsonData });

    const parsedResult = websocketMessageSchema.safeParse(jsonData);

    if (!parsedResult.success) {
      console.log("Error parsing message", parsedResult.error);

      const errorMessage = parsedResult.error.issues
        .map((issue) => issue.message)
        .join(", ");

      return createErrorResponse("Validation error: " + errorMessage);
    }

    // si pasamos el mouse por type y payload, vemos como esta tipado ahora
    const { type, payload } = parsedResult.data;

    switch (type) {
      case "ADD_PARTY":
        return handleAddParty(payload);
      case "UPDATE_PARTY":
        return handleUpdateParty(payload);
      case "DELETE_PARTY":
        return handleDeleteParty(payload);
      case "INCREMENT_VOTES":
        return handleIncrementVotes(payload);
      case "DECREMENT_VOTES":
        return handleDecrementVotes(payload);
      case "GET_PARTIES":
        return handleGetParties();
      default:
        return createErrorResponse(`Invalid message type ${type}`);
    }
  } catch (error) {
    console.error(error);
    return createErrorResponse("Invalid message");
  }
};
