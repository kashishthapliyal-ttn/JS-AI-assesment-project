import { z } from "zod";

export const TicketPriorityEnum = z.enum(["Low", "Medium", "High"]);
export const TicketStatusEnum = z.enum([
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
  "Cancelled",
]);

export const CreateTicketSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(255),
  description: z.string().trim().min(1, "Description is required"),
  priority: TicketPriorityEnum.default("Medium"),
  assignedTo: z.number().int().positive().optional().nullable(),
  createdBy: z
    .number()
    .int()
    .positive({ message: "createdBy must be a positive integer" }),
});

export const UpdateTicketSchema = z
  .object({
    title: z.string().trim().min(1).max(255),
    description: z.string().trim().min(1),
    priority: TicketPriorityEnum,
    assignedTo: z.number().int().positive().nullable(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const StatusChangeSchema = z.object({
  status: TicketStatusEnum,
});

export const CreateCommentSchema = z.object({
  message: z.string().trim().min(1, "Message is required"),
  createdBy: z
    .number()
    .int()
    .positive({ message: "createdBy must be a positive integer" }),
});

export const TicketQuerySchema = z.object({
  q: z.string().optional(),
  status: TicketStatusEnum.optional(),
});
