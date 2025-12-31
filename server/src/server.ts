import compression from "compression";
import express from "express";
import fs from "fs";
import morgan from "morgan";
import path from "path";
import args from "./args.js";
import * as reactRouter from "react-router";
import * as reactRouterExpress from "@react-router/express";
import * as web from "./gen/server/web.js";

const argv = args();

const app = express();
app.use(compression());
app.use(morgan("tiny"));
app.use(express.json());
app.disable("x-powered-by");
console.log("Starting production server");

const webDir =
  argv.webDir || path.join(__dirname, "..", "src", "gen", "client");

console.log(`Serving web files from ${webDir}`);

if (webDir && fs.statSync(webDir).isDirectory()) {
  app.use(
    "/assets",
    express.static(path.join(webDir, "assets"), {
      immutable: true,
      maxAge: "1y",
    })
  );
  app.use(
    express.static(webDir, {
      maxAge: "1h",
    })
  );

  app.use(
    reactRouterExpress.createRequestHandler({
      build: web as reactRouter.ServerBuild,
    })
  );

  app.listen(argv.port, argv.addr, () => {
    console.log(`Server is running on http://${argv.addr}:${argv.port}`);
  });
} else {
  console.error("`web_files` CLI argument is required");
}
