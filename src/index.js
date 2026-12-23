// Dependencies

import normalizeUrl from "normalize-url";
import parsePath from "parse-path";

/*!
 * parseUrl
 * Parses the input url.
 *
 * **Note**: This *throws* if invalid urls are provided.
 *
 * @name parseUrl
 * @function
 * @param {String} url The input url.
 * @param {Boolean|Object} normalize Whether to normalize the url or not.
 * Default is `false`. If `true`, the url will be normalized. If an object,
 * it will be the options object sent to
 * [`normalize-url`](https://github.com/sindresorhus/normalize-url). For
 * SSH urls, normalize won't work.
 *
 * @return {Object} An object containing the following fields:
 *
 *    - `protocols` (Array): An array with the url protocols (usually it has one element).
 *    - `protocol` (String): The first protocol, `"ssh"` (if the url is a ssh url) or `"file"`.
 *    - `port` (String): The domain port.
 *    - `resource` (String): The url domain (including subdomains).
 *    - `host` (String):  The fully qualified domain name of a network host, or its IP address.
 *    - `user` (String): The authentication user (usually for ssh urls).
 *    - `pathname` (String): The url pathname.
 *    - `hash` (String): The url hash.
 *    - `search` (String): The url querystring value.
 *    - `href` (String): The input url.
 *    - `query` (Object): The url querystring, parsed as object.
 *    - `parse_failed` (Boolean): Whether the parsing failed or not.
 */
const parseUrl = (url, normalize = false) => {

    // Constants
    /**
     * ([^@\s\/:\[\]]+) Try to match the user (e.g. `git`, `first.last`, `1user`)
     * (\[[0-9A-Fa-f:.]+\]|[\w\.\-@]+) Match the host/resource (including bracketed IPv6 addresses)
     * ((?:[^%]|%[0-9A-Fa-f]{2})+) Match the path, allowing any character (e.g. spaces, `+`, non-ASCII)
     *                              except for invalid percent-encodings
     */
    const GIT_RE = /^(?:([^@\s\/:\[\]]+)@|https?:\/\/)(\[[0-9A-Fa-f:.]+\]|[\w\.\-@]+)[\/:]((?:[^%]|%[0-9A-Fa-f]{2})+)$/;

    // scp-like urls without a user (e.g. `host.com:owner/repo.git` or
    // `[::1]:owner/repo.git`). Paths starting
    // with `/` are not matched, to keep custom schemes (e.g. `com.example.app:/callback`)
    const GIT_USERLESS_RE = /^()(\[[0-9A-Fa-f:.]+\]|\w[\w\-]*(?:\.[\w\-]+)+):((?:[^%\/]|%[0-9A-Fa-f]{2})(?:[^%]|%[0-9A-Fa-f]{2})*)$/;

    const throwErr = msg => {
        const err = new Error(msg)
        err.subject_url = url
        throw err
    }

    if (typeof url !== "string" || !url.trim()) {
        throwErr("Invalid url.")
    }

    if (url.length > parseUrl.MAX_INPUT_LENGTH) {
        throwErr("Input exceeds maximum length. If needed, change the value of parseUrl.MAX_INPUT_LENGTH.")
    }

    if (normalize) {
        if (typeof normalize !== "object") {
            normalize = {
                stripHash: false
            }
        }
        url = normalizeUrl(url, normalize)
    }

    const parsed = parsePath(url)

    // `host.com:owner/repo.git` is a valid url for `parse-path` (having
    // `host.com` as protocol), but git treats it as a scp-like ssh url
    const isUserlessScp = !parsed.parse_failed
        && parsed.protocol.includes(".")
        && !/^[^:]*:\/\//.test(url)

    // Potential git-ssh urls
    if (parsed.parse_failed || isUserlessScp) {
        const href = isUserlessScp ? url : parsed.href

        // Extract hash fragment before matching, as GIT_RE doesn't handle it
        let hash = ""
        let hrefWithoutHash = href
        const hashIndex = href.indexOf("#")
        if (hashIndex !== -1) {
            hash = href.slice(hashIndex + 1)
            hrefWithoutHash = href.slice(0, hashIndex)
        }

        // Hosts which are not valid protocols (e.g. `192.168.0.1`, `my_host.com` or `[::1]`)
        // make `parse-path` fail, so the user-less form has to be checked there too
        const matched = (!isUserlessScp && hrefWithoutHash.match(GIT_RE))
            || hrefWithoutHash.match(GIT_USERLESS_RE)

        if (matched) {
            parsed.port = ""
            parsed.search = ""
            parsed.query = {}
            parsed.protocols = ["ssh"]
            parsed.protocol = "ssh"
            parsed.resource = matched[2]
            parsed.host = matched[2]
            parsed.user = matched[1]
            parsed.pathname = `/${matched[3]}`
            parsed.parse_failed = false
            parsed.hash = hash
            parsed.href = hash ? `${hrefWithoutHash}#${hash}` : hrefWithoutHash
        } else if (!isUserlessScp) {
            throwErr("URL parsing failed.")
        }
    }

    return parsed;
}

parseUrl.MAX_INPUT_LENGTH = 2048

export default parseUrl;
