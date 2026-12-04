import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getIndiaLocation,
  getIndiaStates
} from "./variants/country/index.js";
import { getUserAgentProfile } from "./variants/user-agent/index.js";
import { getMessages, resolveLanguage } from "./variants/language/index.js";

const app = express();
const port = Number(process.env.PORT) || 3000;
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(currentDirectory, "..");
const clientBuildDirectory = path.join(projectDirectory, "dist");

app.disable("x-powered-by");

app.get("/api/context", (request, response) => {
  const location = getIndiaLocation(request);
  if (location.error) {
    response.status(400).json({ error: location.error });
    return;
  }

  const language = resolveLanguage(
    request.get("accept-language"),
    location.state
  );

  response.set("Cache-Control", "private, no-store");
  response.json({
    userAgent: getUserAgentProfile(request.get("user-agent")),
    country: location.country,
    state: location.state,
    language,
    messages: getMessages(language),
    availableStates: getIndiaStates()
  });
});

app.use(express.static(clientBuildDirectory));

app.get("*path", (_request, response) => {
  response.sendFile(path.join(clientBuildDirectory, "index.html"), (error) => {
    if (error) {
      response.status(404).send("Client build not found. Run `npm run build` first.");
    }
  });
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
