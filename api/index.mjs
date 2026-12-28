import { handleRequest } from "../serve.mjs";

export const config = {
  maxDuration: 300,
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  return handleRequest(req, res);
}
