import parsePath = require("parse-path");
import normalizeUrl = require("normalize-url");

declare namespace parseUrl {
  let MAX_INPUT_LENGTH: number;

  type NormalizeOptions = normalizeUrl.Options;

  type ParsedUrl = parsePath.ParsedPath;

  interface ParsingError extends Error {
    readonly subject_url: string;
  }
}

declare function parseUrl(
  url: string,
  normalize?: boolean | parseUrl.NormalizeOptions
): parseUrl.ParsedUrl;

export = parseUrl;
