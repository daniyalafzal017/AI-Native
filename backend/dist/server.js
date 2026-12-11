"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_1 = require("./config/env");
app_1.app.listen(env_1.env.PORT, "0.0.0.0", () => {
    console.log(`Ajaia Docs backend listening on http://0.0.0.0:${env_1.env.PORT}`);
});
