import { createApp } from "./app";
import pool from "./db";
import { PORT } from "./config";

const app = createApp(pool);

app.listen(PORT, () => {
  console.log(`Support Tickets API running on http://localhost:${PORT}`);
});
