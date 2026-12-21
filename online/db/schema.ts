import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const clips = sqliteTable("clips", {
 id: text("id").primaryKey(),
 name: text("name").notNull(),
 size: integer("size").notNull(),
 created: integer("created").notNull(),
 revision: integer("revision").notNull().default(0),
 edits: text("edits").notNull().default('{"notes":[],"cuts":[],"status":"In review"}')
});
