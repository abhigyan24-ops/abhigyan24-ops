// Draws a picture for this very moment. GET /valley.svg, /hunch.svg and so on (see vercel.json).
import { moment } from "../lib/light.js";
import { weather } from "../lib/news.js";
import pictures from "../lib/pictures.js";

export default async function handler(request, response) {
  const draw = Object.hasOwn(pictures, request.query.name) && pictures[request.query.name];
  if (!draw) return response.status(404).send("No such picture");
  response.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  // one minute at most, so the clock stays right
  response.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, must-revalidate");
  response.status(200).send(draw(moment(new Date(), await weather())));
}
