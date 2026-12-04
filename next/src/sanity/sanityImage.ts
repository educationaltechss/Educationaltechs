import {
  createImageUrlBuilder,
  type SanityImageSource,
} from "@sanity/image-url";
import { client } from "./client";

export { client };

const builder = createImageUrlBuilder(client);

function hasImageSource(source: unknown): source is SanityImageSource {
  if (!source) return false;
  if (typeof source === "string") return source.trim().length > 0;
  if (typeof source === "object") {
    const obj = source as {
      _ref?: string;
      _id?: string;
      url?: string;
      asset?: { _ref?: string; _id?: string; url?: string };
    };
    return Boolean(
      obj._ref ||
        obj._id ||
        obj.url ||
        obj.asset?._ref ||
        obj.asset?._id ||
        obj.asset?.url
    );
  }
  return false;
}

export const urlFor = (source: unknown) => {
  if (!hasImageSource(source)) return null;
  return builder.image(source);
};