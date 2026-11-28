import { pgTable, serial, text, varchar } from "drizzle-orm/pg-core";

export const MockInterview = pgTable('mockInterview', {
  id: serial('id').primaryKey(),
  jsonMockResp: text('jsonMockResp').notNull(),
  jobPosition: varchar('jobPosition').notNull(),
  jobDesc: varchar('jobDesc').notNull(),
  jobExperience: varchar('jobExperience').notNull(),
  createdBy: varchar('createdBy').notNull(),
  createdAt: varchar('createdAt'),
  mockId: varchar('mockId').notNull(),
});

export const UserAnswers = pgTable('userAnswers', {
  id: serial('id').primaryKey(),
  mockId: varchar('mockId').notNull(),
  question: varchar('question').notNull(),
  correctAns: text('correctAns'),
  userAns: text('userAns'),
  feedback: text('feedback'),
  rating: varchar('rating'),
  userEmail: varchar('userEmail'),
  createdAt: varchar('createdAt'),
});

export const UserSubscription = pgTable('userSubscription', {
  id: serial('id').primaryKey(),
  userEmail: varchar('userEmail').notNull(),
  plan: varchar('plan').notNull(),
  orderId: varchar('orderId').notNull(),
  paymentId: varchar('paymentId').unique(),
  status: varchar('status').default('active'),
  createdAt: varchar('createdAt'),
});
