import {z} from "zod";

export type UniverseSecurityCreate = {
  universeId: number
  securityId: number
}

export const UniverseSecurityCreateSchema = z.object({
  universeId: z.number()
    .positive({ message: "Please select an universe." }),
  securityId: z.number()
    .positive({ message: "Please select a security." }),
});