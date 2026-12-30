import React from "react";
const isProd = import.meta.env.VITE_APP_IS_PROD === "true";

export const url = isProd ? "https://linkpulse-1-e09g.onrender.com":"http://localhost:8080"