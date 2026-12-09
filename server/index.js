
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  getIndiaLocation,
  getIndiaStates
} from "./variants/country/index.js";

import { getUserAgentProfile } from "./variants/user-agent/index.js";

import {
  getMessages,
  resolveLanguage
} from "./variants/language/index.js";

const app = express();
const port = Number(process.env.PORT) || 3000;

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(currentDirectory, "..");
const clientBuildDirectory = path.join(projectDirectory, "dist");

app.disable("x-powered-by");

// --------------------------------------------------
// API: Detect visitor context
// --------------------------------------------------

app.get("/api/context", (request, response) => {
  try {
    // 1. Get country code from Cloudflare
    const countryCode = (
      request.get("cf-ipcountry") || ""
    ).trim().toUpperCase();

    // 2. Default values
    let country = "Unknown";
    let state = null;

    // 3. Detect country using Cloudflare
    if (
      /^[A-Z]{2}$/.test(countryCode) &&
      countryCode !== "XX"
    ) {
      country = new Intl.DisplayNames(["en"], {
        type: "region"
      }).of(countryCode) || countryCode;

      // 4. Detect Indian state only for Indian visitors
      if (countryCode === "IN") {
        try {
          const indiaLocation = getIndiaLocation(request);

          if (!indiaLocation.error && indiaLocation.state) {
            state = indiaLocation.state;
          } else {
            console.log(
              "Indian state could not be detected:",
              indiaLocation.error || "State unavailable"
            );
          }
        } catch (error) {
          console.error("Indian state detection error:", error);
        }
      }
    }

    // 5. Fallback only if Cloudflare country header is missing
    else if (!countryCode) {
      try {
        const location = getIndiaLocation(request);

        if (!location.error) {
          country = location.country || "Unknown";
          state = location.state || null;
        } else {
          console.log(
            "Fallback location detection failed:",
            location.error
          );
        }
      } catch (error) {
        console.error("Fallback location error:", error);
      }
    }

    // 6. Detect language
    const language = resolveLanguage(
      request.get("accept-language"),
      state
    );

    // 7. Detect device
    const userAgent = getUserAgentProfile(
      request.get("user-agent") || ""
    );

    // 8. Log debugging information
    console.log("Visitor context:", {
      countryCode: countryCode || "HEADER MISSING",
      country,
      state: state || "Unknown",
      userAgent,
      visitorIPAvailable: Boolean(
        request.get("cf-connecting-ip")
      )
    });

    // 9. Prevent caching of visitor-specific information
    response.set("Cache-Control", "private, no-store");

    // 10. Always return a consistent response
    response.status(200).json({
      country,
      countryCode: countryCode || null,
      state,
      userAgent,
      language,
      messages: getMessages(language),
      availableStates: getIndiaStates()
    });

  } catch (error) {
    console.error("Context API error:", error);

    // Return a usable fallback instead of preventing the app from loading
    response.set("Cache-Control", "private, no-store");

    response.status(200).json({
      country: "Unknown",
      countryCode: null,
      state: null,
      userAgent: getUserAgentProfile(
        request.get("user-agent") || ""
      ),
      language: "en",
      messages: getMessages("en"),
      availableStates: getIndiaStates()
    });
  }
});

// --------------------------------------------------
// Serve React production build
// --------------------------------------------------

app.use(express.static(clientBuildDirectory));

// --------------------------------------------------
// React frontend fallback
// --------------------------------------------------

app.get("*path", (_request, response) => {
  response.sendFile(
    path.join(clientBuildDirectory, "index.html"),
    (error) => {
      if (error) {
        response.status(404).send(
          "Client build not found. Run `npm run build` first."
        );
      }
    }
  );
});

// --------------------------------------------------
// Start Express server
// --------------------------------------------------

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
