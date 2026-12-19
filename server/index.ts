import express from "express";
import compression from "compression";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  app.use(compression({ level: 6 }));

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(
    express.static(staticPath, {
      setHeaders(response, filePath) {
        const fileName = path.basename(filePath);
        if (
          filePath.includes(`${path.sep}assets${path.sep}`) ||
          /\.(?:mp4|webm|jpg|jpeg|png|gif|webp|svg|ico|woff2?)$/i.test(fileName)
        ) {
          response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          response.setHeader("Expires", new Date(Date.now() + 31536000 * 1000).toUTCString());
        } else {
          response.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
        }
      },
    }),
  );

  // Handle client-side routing - serve index.html for all routes
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || "0.0.0.0";

  server.listen(port, host, () => {
    console.log(`Server running on http://${host}:${port}/`);
  });
}

startServer().catch(console.error);
