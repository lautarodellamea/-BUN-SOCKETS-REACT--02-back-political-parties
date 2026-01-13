import { z } from "zod";
const typeSchema = z.enum([
  "GET_PARTIES",
  "ADD_PARTY",
  "UPDATE_PARTY",
  "DELETE_PARTY",
  "INCREMENT_VOTES",
  "DECREMENT_VOTES",
]);

const payloadSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  color: z.string().optional(),
  borderColor: z.string().optional(),
  votes: z.number().optional(),
});

/* 
 {
  "type": "GET_PARTIES",
  "payload": {
      id: string;

      name: string;
      votes: number;
  }
}


*/

export const websocketMessageSchema = z.object({
  type: typeSchema,
  payload: payloadSchema.optional(), // es opcional porque por ejemplo a la hora de listar las partidos no se necesita payload
});

// estas dos exportaciones son para poder usar por separado el tipado tanto del mensaje como del payload
export type MessageParsed = z.infer<typeof websocketMessageSchema>;

export type MessagePayload = z.infer<typeof payloadSchema>;
