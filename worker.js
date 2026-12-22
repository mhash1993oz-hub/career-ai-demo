// Serves the built Career AI demo at koalabots.com.au/career-ai/.
// The files come from one fixed commit, and each is checked against its fingerprint before it is sent.
const BASE = "/career-ai/";
const SOURCE = "https://cdn.jsdelivr.net/gh/mhash1993oz-hub/career-ai-demo@0ac8170117e944d15bfd9089801ebe26b42dd3a8/career-ai/";

// File name: content type and SHA-256 fingerprint.
const FILES = {
  "index.html": ["text/html; charset=utf-8", "662cf8b50d1080e408c523b5d469a5bd934f312ddea9ecd4ffb93d67ab821042"],
  "assets/check-Ce4cxMyp.js": ["text/javascript; charset=utf-8", "e9a0e0970a3b0a27533a9c214e955675c69252ac41087b8e50bc50df0a7a8139"],
  "assets/demo-BPaIf_DF.js": ["text/javascript; charset=utf-8", "27549625507a95b26b7d9876091324f61885d3deda52254ec81cdbda7fd9d90d"],
  "assets/ibm-plex-sans-latin-400-normal-CDDApCn2.woff2": ["font/woff2", "3b646991d30055a93a4ecc499713d4347953a74a947ecab435ab72070cbdab0e"],
  "assets/ibm-plex-sans-latin-400-normal-CYLoc0-x.woff": ["font/woff", "828907bfd14855c880789878bd2b38ffd284a6c27c8b80f6069900f70dae3901"],
  "assets/ibm-plex-sans-latin-600-normal-Cu4Hd6ag.woff": ["font/woff", "7861a349af1e925a80d56547c2c9e0b1e9f6a9002a9a6867351da2f05122ad21"],
  "assets/ibm-plex-sans-latin-600-normal-CuJfVYMP.woff2": ["font/woff2", "8960851d691c054ed38e259bdcf1a6190d157b4203ed5bb32c632a863fb8ec2f"],
  "assets/index-BwvdYSez.js": ["text/javascript; charset=utf-8", "f7da49318267b5f1a5a909eb867197d267f0a3113e31a6e0de8110c0f089867c"],
  "assets/index-DfMy4Bo6.css": ["text/css; charset=utf-8", "dc9d59d5b3276e640636f8a096c9d4cadffb49e572c616379e55c907b1254c92"],
};

const HEADERS = {
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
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

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") return plain("Method not allowed", 405);
    if (url.pathname === BASE.slice(0, -1)) return Response.redirect(url.origin + BASE, 301);

    const name = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) || "index.html" : "";
    if (!Object.hasOwn(FILES, name)) return plain("Page not found", 404);

    const [type, expected] = FILES[name];
    const source = await fetch(SOURCE + name, { cf: { cacheEverything: true } });
    const bytes = await source.arrayBuffer();
    if (!source.ok || (await fingerprint(bytes)) !== expected) {
      return plain("The demo is not available right now. Please try again soon.", 502);
    }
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
