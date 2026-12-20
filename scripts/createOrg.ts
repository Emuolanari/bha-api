// Creates an organisation that can log in to the API.
// Usage: npm run org:create -- "<org name>" <username> <password>
import "dotenv/config";
import { createOrganisation } from "../services/organisationService";
import { pool } from "../services/db";

async function main() {
  const [name, username, password] = process.argv.slice(2);
  if (!name || !username || !password) {
    console.error('Usage: npm run org:create -- "<org name>" <username> <password>');
    process.exit(1);
  }

  const id = await createOrganisation(name, username, password);
  console.log(`Created organisation "${name}" (id ${id}) with username "${username}"`);
}

main()
  .catch((err) => {
    console.error(err.code === "ER_DUP_ENTRY" ? "That username is already taken" : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
