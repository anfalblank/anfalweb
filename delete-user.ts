import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./src/server/db/schema";
import { eq } from "drizzle-orm";
import { config } from "dotenv";

config({ path: ".env.local" });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "",
  authToken: process.env.TURSO_AUTH_TOKEN || "",
});

const db = drizzle(client, { schema });

async function resetUser() {
  const email = "admin@anfalhidayat.web.id";
  
  try {
    // Get existing user
    const users = await db.select().from(schema.user).where(eq(schema.user.email, email));
    
    if (users.length > 0) {
      const userId = users[0].id;
      
      // Delete account first
      await db.delete(schema.account).where(eq(schema.account.userId, userId));
      
      // Delete user
      await db.delete(schema.user).where(eq(schema.user.id, userId));
      
      console.log("✅ User deleted");
    }
    
    console.log("\nNow signup via API: curl -X POST https://www.anfalhidayat.web.id/api/auth/sign-up/email");
  } catch (error) {
    console.error("Error:", error);
  }
  
  process.exit(0);
}

resetUser();
