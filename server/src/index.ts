import "dotenv/config";
import express from "express";
import cors from "cors";
import { generateTripRouter } from "./routes/generateTrip";
import { refineTripRouter } from "./routes/refineTrip";
import { regenerateDayRouter } from "./routes/regenerateDay";
import { errorHandler } from "./middleware/errorHandler";
import { AppError } from "./utils/apiError";

const app = express();

const port = process.env.PORT ? Number(process.env.PORT) : 5000;
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: "512kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

app.use("/api/trips/generate", generateTripRouter);
app.use("/api/trips/refine", refineTripRouter);
app.use("/api/trips/regenerate-day", regenerateDayRouter);

app.use((_req, _res, next) => {
  next(new AppError("NOT_FOUND", "This endpoint does not exist.", 404));
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Wayfarer API listening on http://localhost:${port}`);
});
