import { buildApp } from "@libs/server/app";
import request from "supertest";

export const app = buildApp();
export const api = () => request(app);

export const ALLOWED_ORIGIN = "http://localhost:5173";
