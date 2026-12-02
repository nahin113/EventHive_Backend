import app from "./app";
import config from "./config/env";

const port = Number(config.port) || 5000;

app.listen(port, () => {
  console.log(`EventHive server is running on port ${port}`);
});
