/**
 * mcanoz.com.tr — Cloudflare Workers Edge Katmanı
 * - CLI İstemcileri (curl, wget, httpie) ve /card.txt için ANSI Terminal Kartviziti
 * - /api/edge üzerinden sıfır kayıtlı (zero-log) canlı ağ ve güvenlik telemetrisi
 * - /vcard.vcf üzerinden doğrudan indirilebilir dijital kartvizit
 * - Tarayıcı istekleri için sıfır gecikmeli Static Assets yönlendirmesi
 */

const CLI_AGENT_RE = /^(curl|Wget|HTTPie|xh|fetch|libcurl|Go-http-client|python-httpx)\b/i;

const VCARD_BODY = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "FN:Mehmet Can Öz",
  "N:Öz;Mehmet;Can;;",
  "TITLE:Elektrik-Elektronik Mühendisi & Yazılım Geliştirici",
  "EMAIL;TYPE=INTERNET:mcanoz@mcanoz.com.tr",
  "URL:https://www.mcanoz.com.tr",
  "X-SOCIALPROFILE;TYPE=github:https://github.com/mcanoz",
  "NOTE:Vibe coding, optimal kodlama, mobil/sunucu mimarileri ve siber güvenlik.",
  "END:VCARD",
  ""
].join("\r\n");

function extractEdgeInfo(request) {
  const cf = request.cf || {};
  const connectingIp = request.headers.get("cf-connecting-ip") || "";
  const ipVersion = connectingIp.includes(":") ? "IPv6" : (connectingIp ? "IPv4" : "Edge");

  return {
    colo: typeof cf.colo === "string" && cf.colo ? cf.colo : "EDGE",
    country: typeof cf.country === "string" && cf.country ? cf.country : "TR",
    city: typeof cf.city === "string" && cf.city ? cf.city : "",
    httpProtocol: typeof cf.httpProtocol === "string" && cf.httpProtocol ? cf.httpProtocol : "HTTP/2",
    tlsVersion: typeof cf.tlsVersion === "string" && cf.tlsVersion ? cf.tlsVersion : "TLSv1.3",
    tlsCipher: typeof cf.tlsCipher === "string" && cf.tlsCipher ? cf.tlsCipher : "AEAD-GCM",
    asn: typeof cf.asn === "number" ? cf.asn : null,
    asOrganization: typeof cf.asOrganization === "string" ? cf.asOrganization : "",
    clientTcpRtt: typeof cf.clientTcpRtt === "number" ? cf.clientTcpRtt : null,
    ipVersion
  };
}

function buildAnsiCard(edge, plain = false) {
  const c = plain
    ? { r: "", b: "", d: "", o: "", t: "", g: "", w: "" }
    : {
        r: "\x1b[0m",
        b: "\x1b[1m",
        d: "\x1b[2m",
        o: "\x1b[38;5;202m", // Sinyal Turuncusu
        t: "\x1b[38;5;43m",  // Osiloskop Turkuazı
        g: "\x1b[38;5;78m",  // Terminal Yeşili
        w: "\x1b[38;5;254m"
      };

  const W = 68;
  const bar = "─".repeat(W);
  const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");
  const row = (formatted) => {
    const vis = stripAnsi(formatted).length;
    const pad = " ".repeat(Math.max(0, W - vis));
    return `  ${c.d}│${c.r}${formatted}${pad}${c.d}│${c.r}`;
  };

  const rttText = edge.clientTcpRtt !== null ? `${edge.clientTcpRtt}ms RTT` : "Anycast";
  const rightStatus = `* ${edge.colo} EDGE AKTİF`;
  const leftTitle = "MCANOZ // REV.2026";
  const headerGap = " ".repeat(Math.max(2, W - 4 - leftTitle.length - rightStatus.length));
  const edgeLine = `>> ${edge.colo} Edge | ${edge.httpProtocol} | ${edge.tlsVersion} | ${edge.ipVersion} (${rttText})`.slice(0, W - 4);

  return [
    "",
    `  ${c.d}┌${bar}┐${c.r}`,
    row(`  ${c.o}${c.b}${leftTitle}${c.r}${headerGap}${c.t}${rightStatus}${c.r}  `),
    `  ${c.d}├${bar}┤${c.r}`,
    row(""),
    row(`  ${c.w}${c.b}MEHMET CAN ÖZ${c.r}`),
    row(`  ${c.o}Elektrik-Elektronik Mühendisi & Yazılım Geliştirici${c.r}`),
    row(""),
    row("  Donanım disipliniyle optimal kodlama, vibe coding ile hızlı"),
    row("  prototipleme, mobil/sunucu mimarileri ve siber güvenlik."),
    row(""),
    row(`  ${c.t}E-POSTA${c.r}   mcanoz@mcanoz.com.tr`),
    row(`  ${c.t}WEB${c.r}       https://www.mcanoz.com.tr`),
    row(`  ${c.t}GITHUB${c.r}    https://github.com/mcanoz`),
    row(`  ${c.t}VCARD${c.r}     curl -sL https://www.mcanoz.com.tr/vcard.vcf`),
    row(""),
    `  ${c.d}├${bar}┤${c.r}`,
    row(`  ${c.g}${edgeLine}${c.r}`),
    `  ${c.d}└${bar}┘${c.r}`,
    ""
  ].join("\n");
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const path = url.pathname;
      const ua = request.headers.get("user-agent") || "";
      const accept = request.headers.get("accept") || "";
      const format = url.searchParams.get("format");
      const edge = extractEdgeInfo(request);

      // 1. Canlı Edge & Güvenlik Telemetrisi API'si (Kişisel veri/IP saklamaz)
      if (path === "/api/edge") {
        return Response.json(
          {
            ok: true,
            ...edge,
            // Mini-CTF sinyali: XOR anahtarı 0x2A ('*') -> "SIFIR-BAGIMLILIK-2026"
            signalHex: "79:63:6c:63:78:07:68:6b:6d:63:67:66:63:66:63:61:07:18:1a:18:1c",
            serverTime: new Date().toISOString()
          },
          {
            headers: {
              "Cache-Control": "no-store, max-age=0",
              "X-Content-Type-Options": "nosniff",
              "X-Signal-Protocol": "XOR-0x2A"
            }
          }
        );
      }

      // 2. Doğrudan vCard (.vcf) Uç Noktası
      if (path === "/vcard.vcf") {
        return new Response(VCARD_BODY, {
          headers: {
            "Content-Type": "text/vcard; charset=utf-8",
            "Content-Disposition": 'attachment; filename="Mehmet-Can-Oz.vcf"',
            "Cache-Control": "public, max-age=3600"
          }
        });
      }

      // 3. CLI / curl İstekleri veya /card.txt -> ANSI Terminal Kartviziti
      const isCliRequest = CLI_AGENT_RE.test(ua) && !accept.includes("text/html");
      if (path === "/card.txt" || format === "ansi" || format === "plain" || ((path === "/" || path === "/index.html") && isCliRequest)) {
        const plain = format === "plain" || url.searchParams.get("no-color") === "1";
        console.log(
          JSON.stringify({
            event: "cli_card_served",
            path,
            colo: edge.colo,
            protocol: edge.httpProtocol
          })
        );
        return new Response(buildAnsiCard(edge, plain), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Edge-Colo": edge.colo
          }
        });
      }

      // 4. Standart Web İstekleri -> Static Assets (public/)
      const assetRes = await env.ASSETS.fetch(request);
      const headers = new Headers(assetRes.headers);
      headers.set("X-Edge-Colo", edge.colo);
      headers.set("X-Signal-Hint", "Terminalde 'ctf' yazin // Protokol: /api/edge (XOR 0x2A)");
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers
      });
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "worker_fetch_error",
          error: err instanceof Error ? err.message : String(err)
        })
      );
      return env.ASSETS.fetch(request);
    }
  }
};
