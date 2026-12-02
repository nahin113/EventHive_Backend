import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";

const port = Number(config.port) || 5000;

const main = async (): Promise<void> => {
  try {
    await initDB();
    app.listen(port, () => {
      console.log(`EventHive server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error);
    process.exit(1);
  }
};

main();
