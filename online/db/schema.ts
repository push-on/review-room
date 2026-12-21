import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const clips = sqliteTable("clips", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  size: integer("size").notNull(),
  created: integer("created").notNull(),
  revision: integer("revision").notNull().default(0),
  edits: text("edits")
    .notNull()
    .default('{"notes":[],"cuts":[],"status":"In review"}'),
});

export const boards = sqliteTable("boards", {
  id: text("id").primaryKey(),
  rev: integer("rev").notNull(),
  summary: text("summary").notNull(),
  data: text("data").notNull(),
  trashed: integer("trashed").notNull().default(0),
});
export const preferences = sqliteTable("preferences", {
  id: text("id").primaryKey(),
  value: text("value").notNull(),
  rev: integer("rev").notNull(),
});
export const removed = sqliteTable("removed", {
  id: text("id").primaryKey(),
  expires: integer("expires").notNull(),
  data: text("data").notNull(),
});
