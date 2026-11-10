import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./src/server/db/schema";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { config } from "dotenv";
import { hash, verify } from "@node-rs/argon2";

config({ path: ".env.local" });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_AUTH_TOKEN || "",
});

const db = drizzle(client, { schema });

async function seed() {
  const userId = nanoid();
  const accountId = nanoid();
  const now = new Date();
  const email = "admin@anfalhidayat.web.id";
  const password = "admin123";
  
  // Better Auth uses argon2
  const hashedPassword = await hash(password, {
    memoryCost: 19456,
    timeCost: 2,
    outputLen: 32,
    parallelism: 1,
  });
  
  try {
    const existingUsers = await db.select().from(schema.user).where(eq(schema.user.email, email));
    
    if (existingUsers.length > 0) {
      console.log("User exists, updating password...");
      await db.update(schema.account)
        .set({ password: hashedPassword, updatedAt: now })
        .where(eq(schema.account.userId, existingUsers[0].id));
      console.log("✅ Password updated!");
    } else {
      await db.insert(schema.user).values({
        id: userId,
        name: "Admin",
        email: email,
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      });
      
      await db.insert(schema.account).values({
        id: accountId,
        accountId: userId,
        providerId: "credential",
        userId: userId,
        password: hashedPassword,
        createdAt: now,
        updatedAt: now,
      });
      
      console.log("✅ Admin user created!");
    }
    
    console.log("\n=== LOGIN CREDENTIALS ===");
    console.log("Email: " + email);
    console.log("Password: " + password);
    console.log("Admin Panel: https://www.anfalhidayat.web.id/admin/login");
    console.log("=========================\n");
  } catch (error) {
    console.error("Error:", error);
  }
  
  process.exit(0);
}

seed();
