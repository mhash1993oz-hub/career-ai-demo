// Serves the built Career AI demo at koalabots.com.au/career-ai/.
// The files come from one fixed commit, and each is checked against its fingerprint before it is sent.
const BASE = "/career-ai/";
const COMMIT = "b410851b2b9c13abe43826515e6abfcf01b9a986";
// The second address is used only when the first cannot supply a file.
const SOURCES = [
  "https://cdn.jsdelivr.net/gh/mhash1993oz-hub/career-ai-demo@" + COMMIT + "/career-ai/",
  "https://raw.githubusercontent.com/mhash1993oz-hub/career-ai-demo/" + COMMIT + "/career-ai/",
];

// File name: content type and SHA-256 fingerprint.
const FILES = {
  "index.html": ["text/html; charset=utf-8", "3821c764ee414dcecc0b93d36207647e096abbbea88277e38289544173b059ca"],
  "assets/check-CzxlHdB-.js": ["text/javascript; charset=utf-8", "66b04623cae7f2c88c196b312906bcfa67ca06d88006a241f48ae1af210b4d2b"],
  "assets/demo-4-vN3tSU.js": ["text/javascript; charset=utf-8", "723cf57fd6c068703c9a27e4b1d5ef9aa459a722743d64332d99700fab9571c6"],
  "assets/ibm-plex-sans-latin-400-normal-CDDApCn2.woff2": ["font/woff2", "3b646991d30055a93a4ecc499713d4347953a74a947ecab435ab72070cbdab0e"],
  "assets/ibm-plex-sans-latin-400-normal-CYLoc0-x.woff": ["font/woff", "828907bfd14855c880789878bd2b38ffd284a6c27c8b80f6069900f70dae3901"],
  "assets/ibm-plex-sans-latin-500-normal-6ng42L7E.woff2": ["font/woff2", "0717336fb31fcdcde4b8deb3675bb4a0f7f6d484864afcd6751ac29975962203"],
  "assets/ibm-plex-sans-latin-500-normal-BgVn5rGT.woff": ["font/woff", "8d2c7b2eca91869d447851a9c8bd07edf629b26025eacb882291e03b384b4e35"],
  "assets/ibm-plex-sans-latin-600-normal-Cu4Hd6ag.woff": ["font/woff", "7861a349af1e925a80d56547c2c9e0b1e9f6a9002a9a6867351da2f05122ad21"],
  "assets/ibm-plex-sans-latin-600-normal-CuJfVYMP.woff2": ["font/woff2", "8960851d691c054ed38e259bdcf1a6190d157b4203ed5bb32c632a863fb8ec2f"],
  "assets/index-Bmls-cOb.js": ["text/javascript; charset=utf-8", "3f7a9056fa6677a8e39a4ad252cbcc657550572f588cdae776613a0d559f3edd"],
  "assets/index-nQTPkcP2.css": ["text/css; charset=utf-8", "e962318dd031b672b38f6e9073288a25c5da1c5f259f40de57efdd83c779c86d"],
};

const HEADERS = {
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

const plain = (text, status) =>
  new Response(text, { status, headers: { ...HEADERS, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

async function fingerprint(bytes) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return [...hash].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function load(name, expected) {
  for (const source of SOURCES) {
    const response = await fetch(source + name, { cf: { cacheEverything: true } }).catch(() => null);
    if (!response?.ok) continue;
    const bytes = await response.arrayBuffer();
    if ((await fingerprint(bytes)) === expected) return bytes;
  }
  return null;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") return plain("Method not allowed", 405);
    if (url.pathname === BASE.slice(0, -1)) return Response.redirect(url.origin + BASE, 301);

    const name = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) || "index.html" : "";
    if (!Object.hasOwn(FILES, name)) return plain("Page not found", 404);

    const [type, expected] = FILES[name];
    const bytes = await load(name, expected);
    if (!bytes) return plain("The demo is not available right now. Please try again soon.", 502);
    return new Response(request.method === "HEAD" ? null : bytes, {
      headers: {
        ...HEADERS,
        "Content-Type": type,
        // Built files have a new name whenever they change, so browsers can keep them.
        "Cache-Control": name === "index.html" ? "public, max-age=300" : "public, max-age=31536000, immutable",
      },
    });
  },
};
