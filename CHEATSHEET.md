# HTTP Status Codes Guide

73 HTTP status codes: the 63 in the IANA registry from 100 to 511 (all except the temporary 104) and 10 common unofficial ones, each with what it means, when to use it, an example response, REST API advice and Laravel notes.

Searchable version with instant search, filters and copy buttons: **https://asimcreative.github.io/http-status-codes-guide/**

Sources: IANA HTTP Status Code Registry and RFC 9110. Laravel notes checked against the Laravel 13 framework source.

> This file is built from `data/http.json` by `npm run build`. Edit the JSON, not this file.

## Quick reference

| Code | Name | In one line |
| --- | --- | --- |
| [100](#100) | Continue | Interim response: the request headers look fine, go ahead and send the body. |
| [101](#101) | Switching Protocols | The server agrees to switch the connection to the protocol named in the client's `Upgrade` header, most often WebSocket. |
| [102](#102) | Processing (deprecated) | WebDAV interim response saying a long request is still being worked on, so the client should not time out. |
| [103](#103) | Early Hints | Interim response with `Link` headers sent before the final response, so the browser can preload assets or open connections while the server is still working. |
| [200](#200) | OK | The request succeeded. The body holds the result. |
| [201](#201) | Created | A new resource was created. Point to it with a `Location` header. |
| [202](#202) | Accepted | The request was accepted for processing, but the work is not done yet and may still fail. |
| [203](#203) | Non-Authoritative Information | Success, but a transforming proxy changed the origin server's `200` response. |
| [204](#204) | No Content | Success, and there is deliberately no body. |
| [205](#205) | Reset Content | Success. The client should reset the view that sent the request, for example clear a form. |
| [206](#206) | Partial Content | The server is sending only the byte range the client asked for with a `Range` header. |
| [207](#207) | Multi-Status | WebDAV response carrying a separate status for each of several resources in an XML body. |
| [208](#208) | Already Reported | Used inside a WebDAV `207` body: this resource was already listed earlier in the same response. |
| [226](#226) | IM Used | The response is the result of instance manipulations (for example a delta against a version the client already has). |
| [300](#300) | Multiple Choices | The resource has several representations and the client (or user) should pick one. |
| [301](#301) | Moved Permanently | The resource has a new permanent URL, given in `Location`. Clients and search engines should use the new one from now on. |
| [302](#302) | Found | Temporary redirect to the URL in `Location`. Keep using the original URL for future requests. |
| [303](#303) | See Other | Go and `GET` the result at the URL in `Location`. The method always becomes `GET`. |
| [304](#304) | Not Modified | The cached copy is still valid. Sent instead of `200` to a conditional request, with no body. |
| [305](#305) | Use Proxy (deprecated) | Used to tell the client to repeat the request through a proxy. Deprecated because it let a server choose a client's proxy. |
| [306](#306) | (Unused) (unused) | Reserved. It was "Switch Proxy" in an early draft and is no longer used. |
| [307](#307) | Temporary Redirect | Temporary redirect where the client must repeat the same method and body at the new URL. |
| [308](#308) | Permanent Redirect | Permanent redirect where the client must repeat the same method and body at the new URL. |
| [400](#400) | Bad Request | The server cannot or will not process the request because of a client error: broken syntax, invalid framing, malformed JSON, a bad parameter. |
| [401](#401) | Unauthorized | The request has no valid credentials. Despite the name it means "unauthenticated": log in or send a valid token and try again. |
| [402](#402) | Payment Required | Reserved for future use by the spec. Some services use it when a payment or plan is required. |
| [403](#403) | Forbidden | The server understood who you are (or does not care) and refuses. Logging in again will not help. |
| [404](#404) | Not Found | There is nothing at this URL, or the server will not say whether there is. |
| [405](#405) | Method Not Allowed | The URL exists, but not for this HTTP method. The response must list the allowed methods in `Allow`. |
| [406](#406) | Not Acceptable | The server cannot produce a response in any format the client listed in `Accept` (or `Accept-Language`, `Accept-Encoding`). |
| [407](#407) | Proxy Authentication Required | Like `401`, but the proxy between the client and the server wants credentials. |
| [408](#408) | Request Timeout | The client took too long to send the request, so the server gave up and closes the connection. |
| [409](#409) | Conflict | The request conflicts with the current state of the resource. The client can often resolve it and retry. |
| [410](#410) | Gone | The resource used to exist, has been removed on purpose and will not come back. No forwarding address. |
| [411](#411) | Length Required | The server refuses a request body without a `Content-Length` header. |
| [412](#412) | Precondition Failed | A condition in the request headers, such as `If-Match` or `If-Unmodified-Since`, was false. |
| [413](#413) | Content Too Large | The request body is bigger than the server is willing to accept. |
| [414](#414) | URI Too Long | The URL (usually its query string) is longer than the server will process. |
| [415](#415) | Unsupported Media Type | The server does not accept the body's format (`Content-Type`) or encoding (`Content-Encoding`). |
| [416](#416) | Range Not Satisfiable | None of the byte ranges in the `Range` header fit inside the resource. |
| [417](#417) | Expectation Failed | The server cannot meet the `Expect` request header. |
| [418](#418) | I'm a teapot (unused) | An April Fools' joke from RFC 2324 (the Hyper Text Coffee Pot Control Protocol). HTTP lists the code as unused and reserves it. |
| [421](#421) | Misdirected Request | The request reached a server that cannot answer for that host and scheme. |
| [422](#422) | Unprocessable Content | The request is well-formed, but the content fails validation or business rules. |
| [423](#423) | Locked | WebDAV: the resource is locked and cannot be changed right now. |
| [424](#424) | Failed Dependency | WebDAV: this action failed because another action it depended on failed. |
| [425](#425) | Too Early | The server will not process a request that arrived in TLS 1.3 early data (0-RTT), because it could be replayed. |
| [426](#426) | Upgrade Required | The server refuses the request over the current protocol and says which one to upgrade to in the `Upgrade` header. |
| [428](#428) | Precondition Required | The server requires a conditional request (for example `If-Match`) for this change. |
| [429](#429) | Too Many Requests | The client is rate limited. `Retry-After` says when to try again. |
| [431](#431) | Request Header Fields Too Large | The request headers, in total or a single one, are too large. Usually too many or too big cookies. |
| [451](#451) | Unavailable For Legal Reasons | Access is denied because of a legal demand, such as a court order or a government block. The number is a nod to Fahrenheit 451. |
| [500](#500) | Internal Server Error | Something unexpected broke on the server. The generic "it's our fault" error. |
| [501](#501) | Not Implemented | The server does not support the functionality needed, typically an HTTP method it does not recognise at all. |
| [502](#502) | Bad Gateway | A gateway or proxy got an invalid response, or none at all, from the server behind it. |
| [503](#503) | Service Unavailable | The server cannot handle the request right now because of maintenance or overload. It should work later. |
| [504](#504) | Gateway Timeout | A gateway or proxy did not get a response from the server behind it in time. |
| [505](#505) | HTTP Version Not Supported | The server does not support the major HTTP version used in the request. |
| [506](#506) | Variant Also Negotiates | Server misconfiguration in transparent content negotiation: the chosen variant is itself set up to negotiate, which would loop. |
| [507](#507) | Insufficient Storage | WebDAV: the server cannot store what the request needs, for example the disk or quota is full. |
| [508](#508) | Loop Detected | WebDAV: the server hit an infinite loop while processing a request with `Depth: infinity`. |
| [510](#510) | Not Extended (obsoleted) | The request needed an HTTP extension (RFC 2774) that it did not declare. Marked obsoleted in the IANA registry. |
| [511](#511) | Network Authentication Required | The network (not the website) needs you to log in first, as with hotel or airport Wi-Fi captive portals. |
| [419](#419) | Page Expired (unofficial) | Laravel's code for a failed CSRF check: the form's token is missing or no longer matches the session. |
| [444](#444) | No Response (unofficial) | nginx-only: close the connection without sending anything. It only appears in nginx's access log. |
| [499](#499) | Client Closed Request (unofficial) | nginx-only log code: the client closed the connection before nginx could send the response. |
| [520](#520) | Web Server Returned an Unknown Error (unofficial) | Cloudflare-only: the origin sent something Cloudflare could not use, such as an empty reply, a reset connection or headers that are too large. |
| [521](#521) | Web Server Is Down (unofficial) | Cloudflare-only: the origin refused the connection. |
| [522](#522) | Connection Timed Out (unofficial) | Cloudflare-only: Cloudflare could not establish a TCP connection to the origin in time. |
| [523](#523) | Origin Is Unreachable (unofficial) | Cloudflare-only: Cloudflare cannot reach the origin at all, usually a DNS or routing problem. |
| [524](#524) | A Timeout Occurred (unofficial) | Cloudflare-only: the connection to the origin worked, but no HTTP response arrived within Cloudflare's timeout (125 seconds by default). |
| [525](#525) | SSL Handshake Failed (unofficial) | Cloudflare-only: the TLS handshake between Cloudflare and the origin failed. |
| [526](#526) | Invalid SSL Certificate (unofficial) | Cloudflare-only: with SSL mode Full (strict), the origin's certificate is not valid: expired, self-signed or for another hostname. |

## Contents

- [1xx Informational](#1xx-informational) (4)
- [2xx Success](#2xx-success) (10)
- [3xx Redirection](#3xx-redirection) (9)
- [4xx Client errors](#4xx-client-errors) (29)
- [5xx Server errors](#5xx-server-errors) (11)
- [Unofficial codes](#unofficial-codes) (10)

## 1xx Informational

Interim responses sent before the final one. They never end a request on their own.

<a id="100"></a>

### 100 Continue

<sub>[RFC 9110, section 15.2.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.2.1) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#100)</sub>

Interim response: the request headers look fine, go ahead and send the body.

**When to use**

- A client sends `Expect: 100-continue` with the headers of a large upload and waits before sending the body.
- The server answers `100 Continue` to accept, or sends a final status such as `413` or `401` straight away so the body is never uploaded.

```http
PUT /uploads/video.mp4 HTTP/1.1
Host: api.example.com
Content-Type: video/mp4
Content-Length: 734003200
Expect: 100-continue

HTTP/1.1 100 Continue

(client now sends the body, then gets the final response)
HTTP/1.1 201 Created
Location: /uploads/video.mp4
```

**REST APIs**

- You almost never send this yourself: web servers and HTTP libraries handle `Expect: 100-continue`.
- curl adds `Expect: 100-continue` to large uploads on its own. Send `-H 'Expect:'` to turn it off.

**Laravel and PHP**

- Handled by the web server (nginx, Apache, Caddy) before PHP runs. There is nothing to do in Laravel code.

Constant: `Response::HTTP_CONTINUE` (Symfony and Laravel)

<a id="101"></a>

### 101 Switching Protocols

<sub>[RFC 9110, section 15.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.2.2) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#101)</sub>

The server agrees to switch the connection to the protocol named in the client's `Upgrade` header, most often WebSocket.

**When to use**

- Answering a WebSocket handshake (`Upgrade: websocket`).
- Only exists in HTTP/1.1. HTTP/2 and HTTP/3 do not use `101`; WebSockets over HTTP/2 use extended `CONNECT` (RFC 8441) instead.

```http
GET /chat HTTP/1.1
Host: ws.example.com
Connection: Upgrade
Upgrade: websocket
Sec-WebSocket-Version: 13
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==

HTTP/1.1 101 Switching Protocols
Connection: Upgrade
Upgrade: websocket
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

**REST APIs**

- Behind nginx, a WebSocket only works if the proxy forwards the `Upgrade` and `Connection` headers (`proxy_set_header Upgrade $http_upgrade;`).

**Laravel and PHP**

- A normal PHP-FPM request cannot hold a WebSocket open. Laravel Reverb runs as its own long-running server and answers the `101` handshake.

Constant: `Response::HTTP_SWITCHING_PROTOCOLS` (Symfony and Laravel)

<a id="102"></a>

### 102 Processing

<sub>[RFC 2518](https://www.rfc-editor.org/rfc/rfc2518.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#102)</sub>

**Deprecated.** Do not use it in new work.

WebDAV interim response saying a long request is still being worked on, so the client should not time out.

**When to use**

- Do not use it in new APIs. It was defined in RFC 2518 and left out of RFC 4918, the WebDAV revision that replaced it, because hardly anything implemented it.
- For long work, return `202 Accepted` with a status URL instead.

```http
HTTP/1.1 102 Processing

(later, on the same connection)
HTTP/1.1 207 Multi-Status
Content-Type: application/xml; charset=utf-8
```

**REST APIs**

- Still listed in the IANA registry, but clients and proxies rarely understand it.

**Laravel and PHP**

- Nothing in Laravel sends it. Queue the slow work and respond with `202`.

Constant: `Response::HTTP_PROCESSING` (Symfony and Laravel)

<a id="103"></a>

### 103 Early Hints

<sub>[RFC 8297](https://www.rfc-editor.org/rfc/rfc8297.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#103)</sub>

Interim response with `Link` headers sent before the final response, so the browser can preload assets or open connections while the server is still working.

**When to use**

- The page needs a few seconds of server time, and you already know which CSS, fonts or origins it will need.
- Browsers act on `rel=preload` and `rel=preconnect` hints in a `103`. The final response must still carry its own headers.

```http
HTTP/1.1 103 Early Hints
Link: </build/app.css>; rel=preload; as=style
Link: <https://fonts.example.com>; rel=preconnect

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Link: </build/app.css>; rel=preload; as=style
```

**REST APIs**

- Pointless for JSON APIs. It helps HTML pages with a slow backend.
- CDNs such as Cloudflare can remember the `Link` headers of your final responses and send a `103` from the edge for you.

**Laravel and PHP**

- PHP-FPM cannot send an interim response. Laravel's `AddLinkHeadersForPreloadedAssets` middleware adds `Link` preload headers for Vite assets to the final response, which a CDN can turn into Early Hints.

Constant: `Response::HTTP_EARLY_HINTS` (Symfony and Laravel)

## 2xx Success

The request was received, understood and accepted.

<a id="200"></a>

### 200 OK

<sub>[RFC 9110, section 15.3.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.1) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#200)</sub>

The request succeeded. The body holds the result.

**When to use**

- `GET` that returns a resource or a list.
- `PUT`, `PATCH` or `POST` that returns the updated resource or the result of an action.
- Not for errors. A `200` with `{"error": ...}` in the body breaks caching, monitoring and every HTTP client's error handling.

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, max-age=60

{
  "id": 42,
  "title": "Hello HTTP",
  "status": "published"
}
```

**REST APIs**

- An empty list is still `200` with `[]`, not `404`.
- If there is nothing to return, use `204 No Content` instead of `200` with an empty body.

**Laravel and PHP**

- The default status: returning an array, a model, a collection, a resource or a view from a route gives `200`.
- HTTP client: `$response->ok()`. Tests: `$response->assertOk()`.

Constant: `Response::HTTP_OK` (Symfony and Laravel)

<a id="201"></a>

### 201 Created

<sub>[RFC 9110, section 15.3.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.2) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#201)</sub>

A new resource was created. Point to it with a `Location` header.

**When to use**

- `POST /posts` that creates a post, or a `PUT` that creates a resource at a new URL.
- Return the created resource in the body (with its new `id`) so the client does not need another request.

```http
HTTP/1.1 201 Created
Content-Type: application/json
Location: https://api.example.com/posts/43

{
  "id": 43,
  "title": "Draft",
  "created_at": "2026-12-16T09:30:00Z"
}
```

**REST APIs**

- If creation is queued and not finished yet, use `202 Accepted` instead.
- Creating something that already exists (for example a duplicate email) is `409 Conflict` or `422`, not `201`.

**Laravel and PHP**

- Returning a model that was just created (`wasRecentlyCreated` is true) from a route gives `201` automatically, and so does a `JsonResource` that wraps one.
- HTTP client: `$response->created()`. Tests: `$response->assertCreated()`.

```php
public function store(StorePostRequest $request)
{
    $post = Post::create($request->validated());

    return response()->json($post, 201)
        ->header('Location', route('posts.show', $post));
}
```

Constant: `Response::HTTP_CREATED` (Symfony and Laravel)

<a id="202"></a>

### 202 Accepted

<sub>[RFC 9110, section 15.3.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#202)</sub>

The request was accepted for processing, but the work is not done yet and may still fail.

**When to use**

- Starting slow work in the background: exports, video encoding, bulk imports, sending many emails.
- Tell the client where to check progress: a status URL in the body or a `Location` header.

```http
HTTP/1.1 202 Accepted
Content-Type: application/json
Location: /exports/8f1c2e

{
  "id": "8f1c2e",
  "status": "queued",
  "status_url": "/exports/8f1c2e"
}
```

**REST APIs**

- The status endpoint returns `200` with `queued`, `running`, `done` or `failed`, and a link to the result when it is ready.
- Webhooks are a good alternative to polling for long jobs.

**Laravel and PHP**

- Dispatch a queued job and return `response()->json([...], 202)`.
- HTTP client: `$response->accepted()`. Tests: `$response->assertAccepted()`.

```php
public function export(Request $request)
{
    $export = Export::create(['user_id' => $request->user()->id, 'status' => 'queued']);

    ExportOrders::dispatch($export);

    return response()->json($export, 202)
        ->header('Location', route('exports.show', $export));
}
```

Constant: `Response::HTTP_ACCEPTED` (Symfony and Laravel)

<a id="203"></a>

### 203 Non-Authoritative Information

<sub>[RFC 9110, section 15.3.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.4) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#203)</sub>

Success, but a transforming proxy changed the origin server's `200` response.

**When to use**

- Set by proxies that modify content (for example compressing images or rewriting HTML), so clients know the payload is not the original.
- An origin application has no reason to send it.

```http
HTTP/1.1 203 Non-Authoritative Information
Content-Type: text/html; charset=utf-8
Via: 1.1 optimizer.example.net
```

**REST APIs**

- Treat it like `200` in clients. Do not send it from an API.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_NON_AUTHORITATIVE_INFORMATION` (Symfony and Laravel)

<a id="204"></a>

### 204 No Content

<sub>[RFC 9110, section 15.3.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#204)</sub>

Success, and there is deliberately no body.

**When to use**

- `DELETE` that worked, or a `PUT`/`PATCH` when you do not return the resource.
- CORS preflight (`OPTIONS`) answers and "save" actions that need no data back.
- A `204` can never have a body. Even `null` or `{}` is wrong.

```http
DELETE /posts/43 HTTP/1.1
Host: api.example.com

HTTP/1.1 204 No Content
```

**REST APIs**

- Clients must not try to parse JSON from a `204`. Many "Unexpected end of JSON input" bugs come from calling `response.json()` on one.
- Deleting something that is already gone: `204` (idempotent) or `404` are both defensible; pick one and document it.

**Laravel and PHP**

- `return response()->noContent();` sends a `204`.
- Laravel's CORS middleware answers preflight requests with `204`. A successful Precognition request also gets `204` with a `Precognition-Success: true` header.
- Tests: `$response->assertNoContent()`.

```php
public function destroy(Post $post)
{
    $this->authorize('delete', $post);

    $post->delete();

    return response()->noContent();
}
```

Constant: `Response::HTTP_NO_CONTENT` (Symfony and Laravel)

<a id="205"></a>

### 205 Reset Content

<sub>[RFC 9110, section 15.3.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.6) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#205)</sub>

Success. The client should reset the view that sent the request, for example clear a form.

**When to use**

- In theory: after a data-entry form is submitted, so the user can type the next record.
- In practice browsers do nothing special with it, so it is almost never used.

```http
HTTP/1.1 205 Reset Content
Content-Length: 0
```

**REST APIs**

- Like `204`, it must not have a body. Use `204` or `200` in APIs.

**Laravel and PHP**

- Not used by Laravel. `response('', 205)` if you really need it.

Constant: `Response::HTTP_RESET_CONTENT` (Symfony and Laravel)

<a id="206"></a>

### 206 Partial Content

<sub>[RFC 9110, section 15.3.7](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.7) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#206)</sub>

The server is sending only the byte range the client asked for with a `Range` header.

**When to use**

- Video and audio seeking, resuming downloads, download managers that fetch in parallel.
- Advertise support with `Accept-Ranges: bytes` on the full response.

```http
GET /files/report.pdf HTTP/1.1
Host: example.com
Range: bytes=0-1023

HTTP/1.1 206 Partial Content
Content-Type: application/pdf
Content-Range: bytes 0-1023/146515
Content-Length: 1024
```

**REST APIs**

- Several ranges in one request come back as one `multipart/byteranges` body.
- A range that starts past the end of the file gets `416 Range Not Satisfiable`.

**Laravel and PHP**

- `response()->file()` and `response()->download()` return a Symfony `BinaryFileResponse`, which handles `Range` requests: `206` for a valid range, `416` for an unsatisfiable one.

Constant: `Response::HTTP_PARTIAL_CONTENT` (Symfony and Laravel)

<a id="207"></a>

### 207 Multi-Status

<sub>[RFC 4918](https://www.rfc-editor.org/rfc/rfc4918.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#207)</sub>

WebDAV response carrying a separate status for each of several resources in an XML body.

**When to use**

- WebDAV methods such as `PROPFIND` and `PROPPATCH`.
- Some APIs borrow it for batch endpoints where each item can succeed or fail on its own.

```http
HTTP/1.1 207 Multi-Status
Content-Type: application/xml; charset=utf-8

<?xml version="1.0" encoding="utf-8"?>
<d:multistatus xmlns:d="DAV:">
  <d:response>
    <d:href>/files/a.txt</d:href>
    <d:status>HTTP/1.1 200 OK</d:status>
  </d:response>
  <d:response>
    <d:href>/files/b.txt</d:href>
    <d:status>HTTP/1.1 423 Locked</d:status>
  </d:response>
</d:multistatus>
```

**REST APIs**

- For JSON batch endpoints, many APIs return `200` with a per-item result list instead, which every client understands. If you use `207`, document the body.

**Laravel and PHP**

- Not used by Laravel. `response()->json($results, 207)` for a batch endpoint.

Constant: `Response::HTTP_MULTI_STATUS` (Symfony and Laravel)

<a id="208"></a>

### 208 Already Reported

<sub>[RFC 5842](https://www.rfc-editor.org/rfc/rfc5842.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#208)</sub>

Used inside a WebDAV `207` body: this resource was already listed earlier in the same response.

**When to use**

- WebDAV binding extensions, to avoid listing the same resource again when several bindings point to it.

```http
<d:response>
  <d:href>/shared/projects/</d:href>
  <d:status>HTTP/1.1 208 Already Reported</d:status>
</d:response>
```

**REST APIs**

- Not meant for ordinary APIs.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_ALREADY_REPORTED` (Symfony and Laravel)

<a id="226"></a>

### 226 IM Used

<sub>[RFC 3229](https://www.rfc-editor.org/rfc/rfc3229.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#226)</sub>

The response is the result of instance manipulations (for example a delta against a version the client already has).

**When to use**

- Delta encoding for HTTP, where the client sends `A-IM` and the server returns only the changes.
- Practically unused on the web today.

```http
GET /feed.xml HTTP/1.1
Host: example.com
A-IM: feed
If-None-Match: "v12"

HTTP/1.1 226 IM Used
IM: feed
ETag: "v13"
```

**REST APIs**

- Not something to design an API around.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_IM_USED` (Symfony and Laravel)

## 3xx Redirection

The client has to do something else, usually follow `Location`, to finish the request.

<a id="300"></a>

### 300 Multiple Choices

<sub>[RFC 9110, section 15.4.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.1) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#300)</sub>

The resource has several representations and the client (or user) should pick one.

**When to use**

- Rare. There is no standard format for listing the choices, so browsers do not handle it automatically.
- If there is a preferred choice, the server can put it in `Location`.

```http
HTTP/1.1 300 Multiple Choices
Content-Type: application/json
Location: /docs/guide.en.html

{
  "choices": ["/docs/guide.en.html", "/docs/guide.de.html"]
}
```

**REST APIs**

- Usually better: pick a representation with content negotiation and return `200`, or return `406` if none fits.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_MULTIPLE_CHOICES` (Symfony and Laravel)

<a id="301"></a>

### 301 Moved Permanently

<sub>[RFC 9110, section 15.4.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.2) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#301)</sub>

The resource has a new permanent URL, given in `Location`. Clients and search engines should use the new one from now on.

**When to use**

- Changed slugs, a domain move, `http` to `https`, `www` to the bare domain or the other way round.
- For `GET` pages. Clients may turn a `POST` into a `GET` when following a `301`, so use `308` when the method must stay.

```http
GET /blog/old-post HTTP/1.1
Host: example.com

HTTP/1.1 301 Moved Permanently
Location: https://example.com/blog/new-post
```

**REST APIs**

- Browsers cache `301` aggressively, sometimes with no expiry. Test with `302` first and switch to `301` once the target is final.
- Search engines transfer ranking signals to the new URL.

**Laravel and PHP**

- `Route::permanentRedirect('/old', '/new');` or `redirect('/new', 301)`.
- HTTP client: `$response->movedPermanently()`. Tests: `$response->assertMovedPermanently()`.

```php
Route::permanentRedirect('/blog/old-post', '/blog/new-post');

// or inside a controller
return redirect()->route('posts.show', $post, 301);
```

Constant: `Response::HTTP_MOVED_PERMANENTLY` (Symfony and Laravel)

<a id="302"></a>

### 302 Found

<sub>[RFC 9110, section 15.4.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.3) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#302)</sub>

Temporary redirect to the URL in `Location`. Keep using the original URL for future requests.

**When to use**

- Redirecting after login, to a login page, or back to a form.
- Clients usually follow it with a `GET`, even after a `POST`. If the method must not change, use `307`; to say "now GET this" explicitly, use `303`.

```http
POST /login HTTP/1.1
Host: example.com
Content-Type: application/x-www-form-urlencoded

email=ayesha%40example.com&password=...

HTTP/1.1 302 Found
Location: https://example.com/dashboard
Set-Cookie: session=...; HttpOnly; Secure; SameSite=Lax
```

**REST APIs**

- APIs should not redirect to HTML login pages. Return `401` for JSON clients.

**Laravel and PHP**

- The default for `redirect()`, `back()`, `to_route()`, `redirect()->route()` and `Route::redirect()`.
- Web form validation failures and unauthenticated web requests are answered with a `302` (back to the form, or to the login page).
- Inertia changes a `302` after `PUT`, `PATCH` or `DELETE` into a `303`, so the browser follows it with `GET`.
- Tests: `$response->assertRedirect('/dashboard')` or `assertFound()`.

Constant: `Response::HTTP_FOUND` (Symfony and Laravel)

<a id="303"></a>

### 303 See Other

<sub>[RFC 9110, section 15.4.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.4) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#303)</sub>

Go and `GET` the result at the URL in `Location`. The method always becomes `GET`.

**When to use**

- Post/Redirect/Get: after a form `POST` (or `PUT`/`DELETE`), send the browser to a page that shows the result, so a refresh does not resubmit.
- After starting an async job, pointing to the status resource.

```http
POST /orders HTTP/1.1
Host: shop.example.com

HTTP/1.1 303 See Other
Location: /orders/1001
```

**REST APIs**

- The cleanest redirect after a write in a browser app. APIs usually return `201` with the resource instead of redirecting.

**Laravel and PHP**

- `return redirect()->route('orders.show', $order, 303);`
- Inertia rewrites a `302` after `PUT`, `PATCH` or `DELETE` to `303` for you.

Constant: `Response::HTTP_SEE_OTHER` (Symfony and Laravel)

<a id="304"></a>

### 304 Not Modified

<sub>[RFC 9110, section 15.4.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.5) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#304)</sub>

The cached copy is still valid. Sent instead of `200` to a conditional request, with no body.

**When to use**

- The client sent `If-None-Match` (ETag) or `If-Modified-Since` and the resource has not changed.
- Saves bandwidth: the client reuses what it already has.

```http
GET /api/products HTTP/1.1
Host: api.example.com
If-None-Match: "9f2c1a"

HTTP/1.1 304 Not Modified
ETag: "9f2c1a"
Cache-Control: private, max-age=0, must-revalidate
```

**REST APIs**

- Send the same `ETag`, `Cache-Control` and `Vary` headers a `200` would have.
- Comparing ETags still means building the response, so it saves bandwidth more than server time unless you compute the ETag cheaply.

**Laravel and PHP**

- The `cache.headers` middleware with the `etag` option hashes the response and answers `304` when `If-None-Match` matches: `->middleware('cache.headers:public;max_age=3600;etag')`.
- HTTP client: `$response->notModified()`. Tests: `$response->assertNotModified()`.

Constant: `Response::HTTP_NOT_MODIFIED` (Symfony and Laravel)

<a id="305"></a>

### 305 Use Proxy

<sub>[RFC 9110, section 15.4.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.6) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#305)</sub>

**Deprecated.** Do not use it in new work.

Used to tell the client to repeat the request through a proxy. Deprecated because it let a server choose a client's proxy.

**When to use**

- Never. Browsers ignore it for security reasons.

```http
HTTP/1.1 305 Use Proxy
Location: http://proxy.example.net:8080/
```

**REST APIs**

- Do not send it.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_USE_PROXY` (Symfony and Laravel)

<a id="306"></a>

### 306 (Unused)

<sub>[RFC 9110, section 15.4.7](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.7) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#306)</sub>

**Unused.** The code is reserved and must not be sent.

Reserved. It was "Switch Proxy" in an early draft and is no longer used.

Also known as: Switch Proxy.

**When to use**

- Never. The number stays reserved so it is not reassigned.

```text
(no example: the code is reserved and must not be sent)
```

**REST APIs**

- Do not send it.

**Laravel and PHP**

- Not used by Laravel. Symfony names the constant `HTTP_RESERVED`.

Constant: `Response::HTTP_RESERVED` (Symfony and Laravel)

<a id="307"></a>

### 307 Temporary Redirect

<sub>[RFC 9110, section 15.4.8](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.8) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#307)</sub>

Temporary redirect where the client must repeat the same method and body at the new URL.

**When to use**

- Temporarily moving an endpoint that receives `POST`, `PUT` or `DELETE`, for example during maintenance or a migration.
- Any time a `302` would be right but the method must not turn into `GET`.

```http
POST /api/payments HTTP/1.1
Host: api.example.com

HTTP/1.1 307 Temporary Redirect
Location: https://api-eu.example.com/api/payments
```

**REST APIs**

- Chrome's DevTools shows "307 Internal Redirect" when HSTS upgrades `http` to `https`. That one comes from the browser, not your server.

**Laravel and PHP**

- `Route::redirect('/api/payments', 'https://api-eu.example.com/api/payments', 307);` or `redirect()->to($url, 307)`.
- Tests: `$response->assertTemporaryRedirect()`.

Constant: `Response::HTTP_TEMPORARY_REDIRECT` (Symfony and Laravel)

<a id="308"></a>

### 308 Permanent Redirect

<sub>[RFC 9110, section 15.4.9](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.9) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#308)</sub>

Permanent redirect where the client must repeat the same method and body at the new URL.

**When to use**

- An API endpoint moved for good and clients send `POST`, `PUT` or `DELETE` to it.
- The method-preserving version of `301`. Search engines treat it like a `301`.

```http
PUT /v1/users/7 HTTP/1.1
Host: api.example.com

HTTP/1.1 308 Permanent Redirect
Location: https://api.example.com/v2/users/7
```

**REST APIs**

- Many API clients do not follow redirects for non-GET requests by default, so redirecting is a migration aid, not a substitute for telling clients the new URL.

**Laravel and PHP**

- `Route::redirect('/v1/users/{id}', '/v2/users/{id}', 308);`
- Tests: `$response->assertPermanentRedirect()`.

Constant: `Response::HTTP_PERMANENTLY_REDIRECT` (Symfony and Laravel)

## 4xx Client errors

The request is wrong or not allowed. Retrying it unchanged will fail again.

<a id="400"></a>

### 400 Bad Request

<sub>[RFC 9110, section 15.5.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.1) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#400)</sub>

The server cannot or will not process the request because of a client error: broken syntax, invalid framing, malformed JSON, a bad parameter.

**When to use**

- The request body is not valid JSON, a required header is malformed, a query parameter has an impossible format.
- A generic client error when no more specific `4xx` fits.

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json

{
  "type": "https://api.example.com/problems/invalid-json",
  "title": "Request body is not valid JSON",
  "status": 400,
  "detail": "Unexpected token } at position 41"
}
```

**REST APIs**

- Say what is wrong. RFC 9457 "Problem Details" (`application/problem+json`) gives a standard error body shape.
- For well-formed input that fails validation rules, many APIs (and Laravel) use `422` and keep `400` for malformed requests.

**Laravel and PHP**

- Symfony request exceptions, such as a `SuspiciousOperationException` for an untrusted `Host` header, are turned into a `400` with the message "Bad request.".
- `abort(400, 'Unknown sort field.')` for your own checks.
- HTTP client: `$response->badRequest()`. Tests: `$response->assertBadRequest()`.

Constant: `Response::HTTP_BAD_REQUEST` (Symfony and Laravel)

<a id="401"></a>

### 401 Unauthorized

<sub>[RFC 9110, section 15.5.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#401)</sub>

The request has no valid credentials. Despite the name it means "unauthenticated": log in or send a valid token and try again.

**When to use**

- No token, an expired token, a wrong password, an invalid signature on the credentials.
- The spec requires a `WWW-Authenticate` header naming the scheme (`Bearer`, `Basic`).
- Logged in but not allowed is `403`, not `401`.

```http
GET /api/orders HTTP/1.1
Host: api.example.com
Authorization: Bearer expired-token

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="invalid_token", error_description="The access token expired"
Content-Type: application/json

{
  "message": "Unauthenticated."
}
```

**REST APIs**

- Clients usually react to `401` by refreshing the token or sending the user to log in. Returning `401` for permission problems causes logout loops.

**Laravel and PHP**

- An `AuthenticationException` (thrown by the `auth` and `auth:sanctum` middleware) becomes `401` with `{"message": "Unauthenticated."}` for requests that expect JSON. Browser requests are redirected to the login route with a `302` instead.
- Laravel's JSON `401` does not include a `WWW-Authenticate` header. The `auth.basic` middleware does: it throws `UnauthorizedHttpException` with `WWW-Authenticate: Basic`.
- Laravel ships a default `401` error page. HTTP client: `$response->unauthorized()`. Tests: `$response->assertUnauthorized()`.

```php
// bootstrap/app.php: send JSON errors for every api/* route,
// even when the client forgot "Accept: application/json"
->withExceptions(function (Exceptions $exceptions) {
    $exceptions->shouldRenderJsonWhen(
        fn (Request $request, Throwable $e) => $request->is('api/*') || $request->expectsJson()
    );
})
```

Constant: `Response::HTTP_UNAUTHORIZED` (Symfony and Laravel)

<a id="402"></a>

### 402 Payment Required

<sub>[RFC 9110, section 15.5.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.3) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#402)</sub>

Reserved for future use by the spec. Some services use it when a payment or plan is required.

**When to use**

- No standard meaning, so document it if you use it: an expired subscription, a plan limit, a declined card.
- Stripe returns `402` when parameters were valid but the request failed, for example a declined card.

```http
HTTP/1.1 402 Payment Required
Content-Type: application/json

{
  "message": "Your trial has ended. Choose a plan to keep using exports.",
  "upgrade_url": "https://example.com/billing"
}
```

**REST APIs**

- Generic clients have no special handling for it, so the body must explain what to do.

**Laravel and PHP**

- Laravel ships a default `402` error page; nothing throws it automatically. `abort(402, 'Payment required.')`.
- HTTP client: `$response->paymentRequired()`. Tests: `$response->assertPaymentRequired()`.

Constant: `Response::HTTP_PAYMENT_REQUIRED` (Symfony and Laravel)

<a id="403"></a>

### 403 Forbidden

<sub>[RFC 9110, section 15.5.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.4) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#403)</sub>

The server understood who you are (or does not care) and refuses. Logging in again will not help.

**When to use**

- The user is authenticated but lacks the role or permission, or the resource belongs to someone else.
- A blocked IP, a disabled account, a failed CSRF or signature check.
- If even admitting the resource exists is a leak, return `404` instead.

```http
DELETE /api/posts/42 HTTP/1.1
Host: api.example.com
Authorization: Bearer valid-token-of-another-user

HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "message": "This action is unauthorized."
}
```

**REST APIs**

- `401` means "who are you?"; `403` means "I know who you are, and no".

**Laravel and PHP**

- An `AuthorizationException` from gates and policies (`Gate::authorize()`, `$this->authorize()`, the `can` middleware) becomes `403` with "This action is unauthorized." unless you pass your own message.
- From a policy, `Response::denyAsNotFound()` turns the denial into a `404`, and `Response::denyWithStatus(409)` uses any status you choose.
- The `signed` middleware throws `InvalidSignatureException` (`403`, "Invalid signature."). The `verified` middleware answers JSON requests with `403` "Your email address is not verified.".
- Laravel ships a default `403` error page. Tests: `$response->assertForbidden()`.

```php
// app/Policies/PostPolicy.php
public function update(User $user, Post $post): Response
{
    return $user->id === $post->user_id
        ? Response::allow()
        : Response::deny('You do not own this post.'); // 403
}
```

Constant: `Response::HTTP_FORBIDDEN` (Symfony and Laravel)

<a id="404"></a>

### 404 Not Found

<sub>[RFC 9110, section 15.5.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#404)</sub>

There is nothing at this URL, or the server will not say whether there is.

**When to use**

- Unknown route, or an id that does not exist (`/users/999`).
- Hiding a resource the user may not know about, instead of `403`.
- If it existed and is permanently gone, `410` is more precise.

```http
GET /api/posts/999 HTTP/1.1
Host: api.example.com
Accept: application/json

HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "message": "No query results for model [App\\Models\\Post] 999"
}
```

**REST APIs**

- An empty search or filter result is `200` with `[]`, not `404`.
- Do not use `404` for a wrong HTTP method on an existing route: that is `405`.

**Laravel and PHP**

- No matching route throws `NotFoundHttpException` ("The route api/foo could not be found.").
- A failed route model binding, `findOrFail()` or `firstOrFail()` throws `ModelNotFoundException`, which becomes `404`. With `APP_DEBUG=false`, the JSON message still names the model class and id, as in the example; replace it with a render callback if that matters.
- `abort(404)`, `abort_if($post->draft, 404)` and `Route::fallback()` for your own cases. Laravel ships a default `404` error page.
- HTTP client: `$response->notFound()`. Tests: `$response->assertNotFound()`.

```php
// bootstrap/app.php
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

->withExceptions(function (Exceptions $exceptions) {
    $exceptions->render(function (NotFoundHttpException $e, Request $request) {
        if ($request->is('api/*')) {
            return response()->json(['message' => 'Record not found.'], 404);
        }
    });
})
```

Constant: `Response::HTTP_NOT_FOUND` (Symfony and Laravel)

<a id="405"></a>

### 405 Method Not Allowed

<sub>[RFC 9110, section 15.5.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#405)</sub>

The URL exists, but not for this HTTP method. The response must list the allowed methods in `Allow`.

**When to use**

- `DELETE /api/orders` when only `GET` and `POST` are routed there.
- A form posting to a `GET`-only route.

```http
PUT /api/orders HTTP/1.1
Host: api.example.com

HTTP/1.1 405 Method Not Allowed
Allow: GET, HEAD, POST
Content-Type: application/json

{
  "message": "The PUT method is not supported for route api/orders. Supported methods: GET, HEAD, POST."
}
```

**REST APIs**

- `405` is about this resource; `501` means the server does not support the method anywhere.

**Laravel and PHP**

- The router throws `MethodNotAllowedHttpException` with the `Allow` header set and a message like the one in the example.
- HTML forms can only send `GET` and `POST`. Add `@method('PUT')` (or `@method('DELETE')`) so Laravel routes the `POST` as the real method.
- Tests: `$response->assertMethodNotAllowed()`.

Constant: `Response::HTTP_METHOD_NOT_ALLOWED` (Symfony and Laravel)

<a id="406"></a>

### 406 Not Acceptable

<sub>[RFC 9110, section 15.5.7](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.7) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#406)</sub>

The server cannot produce a response in any format the client listed in `Accept` (or `Accept-Language`, `Accept-Encoding`).

**When to use**

- The client sends `Accept: application/xml` and the API only speaks JSON, and you prefer to refuse rather than send JSON anyway.

```http
GET /api/reports/7 HTTP/1.1
Host: api.example.com
Accept: application/xml

HTTP/1.1 406 Not Acceptable
Content-Type: application/json

{
  "message": "Supported formats: application/json, text/csv"
}
```

**REST APIs**

- Many APIs ignore `Accept` and always return JSON. That is allowed: the server may send a default representation instead of a `406`.

**Laravel and PHP**

- Nothing returns it automatically. `$request->accepts(['application/json'])` and `abort(406)` if you want strict negotiation.
- Tests: `$response->assertNotAcceptable()`.

Constant: `Response::HTTP_NOT_ACCEPTABLE` (Symfony and Laravel)

<a id="407"></a>

### 407 Proxy Authentication Required

<sub>[RFC 9110, section 15.5.8](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.8) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#407)</sub>

Like `401`, but the proxy between the client and the server wants credentials.

**When to use**

- Sent by forward proxies (corporate networks), with a `Proxy-Authenticate` header. The client retries with `Proxy-Authorization`.

```http
HTTP/1.1 407 Proxy Authentication Required
Proxy-Authenticate: Basic realm="Corporate proxy"
```

**REST APIs**

- Your application should never send it. Seeing it in a client log means a proxy is in the way.

**Laravel and PHP**

- Not used by Laravel. If outgoing `Http::` calls get it, configure the proxy credentials for Guzzle.

Constant: `Response::HTTP_PROXY_AUTHENTICATION_REQUIRED` (Symfony and Laravel)

<a id="408"></a>

### 408 Request Timeout

<sub>[RFC 9110, section 15.5.9](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.9) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#408)</sub>

The client took too long to send the request, so the server gave up and closes the connection.

**When to use**

- Sent by servers when a connection stays idle or a request body trickles in too slowly.
- Not for a slow backend: that is `504` (or `503`).

```http
HTTP/1.1 408 Request Timeout
Connection: close
Content-Type: text/plain

Request timed out.
```

**REST APIs**

- Safe for clients to retry on a new connection.

**Laravel and PHP**

- Comes from the web server, not Laravel. nginx answers `408` when `client_header_timeout` or `client_body_timeout` (both 60s by default) runs out.
- HTTP client: `$response->requestTimeout()`. Tests: `$response->assertRequestTimeout()`.

Constant: `Response::HTTP_REQUEST_TIMEOUT` (Symfony and Laravel)

<a id="409"></a>

### 409 Conflict

<sub>[RFC 9110, section 15.5.10](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.10) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#409)</sub>

The request conflicts with the current state of the resource. The client can often resolve it and retry.

**When to use**

- Creating something that must be unique and already exists (a username, a slug).
- An invalid state change: cancelling an order that has shipped.
- Edit conflicts when you do not use `If-Match` (with it, the answer is `412`).

```http
POST /api/users HTTP/1.1
Host: api.example.com
Content-Type: application/json

{"username": "ayesha"}

HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "message": "The username is already taken."
}
```

**REST APIs**

- Explain the conflict in the body so the client can fix it.
- Duplicate values found by validation rules (`unique:users`) are usually reported as `422` together with other field errors; `409` fits conflicts found at write time.

**Laravel and PHP**

- Nothing maps to `409` automatically. Catch `Illuminate\Database\UniqueConstraintViolationException` or use `abort(409, ...)`.
- Inertia answers with `409` and an `X-Inertia-Location` header when the asset version changed, which makes the client do a full page load.
- HTTP client: `$response->conflict()`. Tests: `$response->assertConflict()`.

```php
use Illuminate\Database\UniqueConstraintViolationException;

try {
    $user = User::create($data);
} catch (UniqueConstraintViolationException) {
    abort(409, 'The username is already taken.');
}
```

Constant: `Response::HTTP_CONFLICT` (Symfony and Laravel)

<a id="410"></a>

### 410 Gone

<sub>[RFC 9110, section 15.5.11](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.11) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#410)</sub>

The resource used to exist, has been removed on purpose and will not come back. No forwarding address.

**When to use**

- A deleted account page, an expired promotion, a retired API version.
- If you do not know whether it is permanent, use `404`.

```http
GET /api/v1/orders HTTP/1.1
Host: api.example.com

HTTP/1.1 410 Gone
Content-Type: application/json

{
  "message": "API v1 was retired on 2026-06-30. Use /api/v2/orders."
}
```

**REST APIs**

- Search engines tend to drop a `410` URL faster than a `404` one.
- Cacheable by default, like `404`.

**Laravel and PHP**

- `abort(410, 'This API version has been retired.')`. Tests: `$response->assertGone()`.

Constant: `Response::HTTP_GONE` (Symfony and Laravel)

<a id="411"></a>

### 411 Length Required

<sub>[RFC 9110, section 15.5.12](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.12) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#411)</sub>

The server refuses a request body without a `Content-Length` header.

**When to use**

- Servers or endpoints that do not accept chunked uploads and need the size up front.

```http
POST /upload HTTP/1.1
Host: files.example.com
Transfer-Encoding: chunked

HTTP/1.1 411 Length Required
Content-Type: text/plain

Content-Length is required.
```

**REST APIs**

- Rare in practice: HTTP clients set `Content-Length` for normal bodies.

**Laravel and PHP**

- Not thrown by Laravel. Symfony has `LengthRequiredHttpException`.

Constant: `Response::HTTP_LENGTH_REQUIRED` (Symfony and Laravel)

<a id="412"></a>

### 412 Precondition Failed

<sub>[RFC 9110, section 15.5.13](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.13) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#412)</sub>

A condition in the request headers, such as `If-Match` or `If-Unmodified-Since`, was false.

**When to use**

- Optimistic concurrency: the client sends the `ETag` it last saw in `If-Match`, and someone changed the resource since then.
- Prevents the "lost update" problem where two people overwrite each other.

```http
PUT /api/posts/42 HTTP/1.1
Host: api.example.com
If-Match: "v3"
Content-Type: application/json

{"title": "New title"}

HTTP/1.1 412 Precondition Failed
ETag: "v4"
Content-Type: application/json

{
  "message": "The post was changed by someone else. Reload and try again."
}
```

**REST APIs**

- Pair it with `428 Precondition Required` to force clients to send `If-Match` at all.

**Laravel and PHP**

- Not automatic for writes. Compare `$request->header('If-Match')` with the current version and `abort(412)`. Symfony has `PreconditionFailedHttpException`.

Constant: `Response::HTTP_PRECONDITION_FAILED` (Symfony and Laravel)

<a id="413"></a>

### 413 Content Too Large

<sub>[RFC 9110, section 15.5.14](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.14) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#413)</sub>

The request body is bigger than the server is willing to accept.

Also known as: Payload Too Large, Request Entity Too Large.

**When to use**

- File uploads or JSON bodies over the size limit.
- If the limit is temporary, add `Retry-After`.

```http
POST /api/avatars HTTP/1.1
Host: api.example.com
Content-Type: multipart/form-data; boundary=x
Content-Length: 52428800

HTTP/1.1 413 Content Too Large
Content-Type: application/json

{
  "message": "Files must be 10 MB or smaller."
}
```

**REST APIs**

- Document the limit and check the size in the client before uploading. For large files, use chunked or direct-to-storage uploads (pre-signed URLs).

**Laravel and PHP**

- nginx rejects bodies over `client_max_body_size` (1 MB by default) with its own `413` page before PHP runs.
- Next, PHP's `post_max_size` and `upload_max_filesize` apply. Laravel's `ValidatePostSize` middleware throws `PostTooLargeException` (`413`) when `Content-Length` is over `post_max_size`.
- For per-field limits use validation (`'avatar' => 'file|max:10240'`, in kilobytes), which answers `422`.

Constant: `Response::HTTP_REQUEST_ENTITY_TOO_LARGE` (Symfony and Laravel)

<a id="414"></a>

### 414 URI Too Long

<sub>[RFC 9110, section 15.5.15](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.15) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#414)</sub>

The URL (usually its query string) is longer than the server will process.

Also known as: Request-URI Too Long.

**When to use**

- Huge filter lists or encoded state in the query string, or a redirect loop that keeps appending to the URL.

```http
GET /api/search?ids=1,2,3,4,5,...(40,000 more characters) HTTP/1.1
Host: api.example.com

HTTP/1.1 414 URI Too Long
Content-Type: text/html
```

**REST APIs**

- Move large inputs into a request body, for example `POST /search` with a JSON filter.
- Keep URLs under about 2,000 characters if they must work everywhere, including logs and CDNs.

**Laravel and PHP**

- Comes from the web server, not Laravel. nginx answers `414` when the request line does not fit in `large_client_header_buffers` (8 KB by default).

Constant: `Response::HTTP_REQUEST_URI_TOO_LONG` (Symfony and Laravel)

<a id="415"></a>

### 415 Unsupported Media Type

<sub>[RFC 9110, section 15.5.16](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.16) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#415)</sub>

The server does not accept the body's format (`Content-Type`) or encoding (`Content-Encoding`).

**When to use**

- An endpoint that only takes JSON gets `text/plain` or form data.
- An upload of a file type you do not accept, when you check the request `Content-Type`.

```http
POST /api/posts HTTP/1.1
Host: api.example.com
Content-Type: text/plain

title=Hello

HTTP/1.1 415 Unsupported Media Type
Accept-Post: application/json
Content-Type: application/json

{
  "message": "Send the body as application/json."
}
```

**REST APIs**

- `Accept-Post` and `Accept-Patch` response headers tell the client which formats work.
- Do not confuse it with `406`, which is about the response format the client wants.

**Laravel and PHP**

- Nothing returns it automatically: Laravel reads JSON and form bodies alike. Check `$request->isJson()` and `abort(415)` if you want to be strict.
- Tests: `$response->assertUnsupportedMediaType()`.

Constant: `Response::HTTP_UNSUPPORTED_MEDIA_TYPE` (Symfony and Laravel)

<a id="416"></a>

### 416 Range Not Satisfiable

<sub>[RFC 9110, section 15.5.17](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.17) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#416)</sub>

None of the byte ranges in the `Range` header fit inside the resource.

Also known as: Requested Range Not Satisfiable.

**When to use**

- A resumed download asks for bytes past the end of the file (often because the file changed).
- Send `Content-Range: bytes */<length>` so the client learns the real size.

```http
GET /files/report.pdf HTTP/1.1
Host: example.com
Range: bytes=200000-

HTTP/1.1 416 Range Not Satisfiable
Content-Range: bytes */146515
```

**REST APIs**

- A server may also ignore `Range` and send the whole file with `200`.

**Laravel and PHP**

- `response()->file()` and `response()->download()` (Symfony `BinaryFileResponse`) answer `416` for ranges they cannot satisfy.

Constant: `Response::HTTP_REQUESTED_RANGE_NOT_SATISFIABLE` (Symfony and Laravel)

<a id="417"></a>

### 417 Expectation Failed

<sub>[RFC 9110, section 15.5.18](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.18) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#417)</sub>

The server cannot meet the `Expect` request header.

**When to use**

- A client sends an `Expect` value the server does not support. `100-continue` is the only one defined.

```http
PUT /data HTTP/1.1
Host: example.com
Expect: something-else

HTTP/1.1 417 Expectation Failed
```

**REST APIs**

- If a client gets `417` for `Expect: 100-continue`, it can resend the request without that header.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_EXPECTATION_FAILED` (Symfony and Laravel)

<a id="418"></a>

### 418 I'm a teapot

<sub>[RFC 9110, section 15.5.19](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.19) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#418)</sub>

**Unused.** The code is reserved and must not be sent.

An April Fools' joke from RFC 2324 (the Hyper Text Coffee Pot Control Protocol). HTTP lists the code as unused and reserves it.

**When to use**

- Never in a real API. It is reserved so nothing else gets the number, and some services use it as an easter egg.

```text
BREW /pot-1 HTCPCP/1.0
Content-Type: message/coffeepot

start

HTCPCP/1.0 418 I'm a teapot
```

**REST APIs**

- Do not use it to mean "bot detected" or anything else; pick a real code such as `403` or `429`.

**Laravel and PHP**

- Not used by Laravel. Symfony keeps the constant `HTTP_I_AM_A_TEAPOT`.

Constant: `Response::HTTP_I_AM_A_TEAPOT` (Symfony and Laravel)

<a id="421"></a>

### 421 Misdirected Request

<sub>[RFC 9110, section 15.5.20](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.20) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#421)</sub>

The request reached a server that cannot answer for that host and scheme.

**When to use**

- HTTP/2 and HTTP/3 let a browser reuse one connection for several hostnames covered by the same TLS certificate. If that connection lands on a server that does not host the other name, it answers `421`.
- The client may retry on a new connection.

```http
GET / HTTP/2
Host: shop.example.com
(sent on a connection opened for www.example.com)

HTTP/2 421 Misdirected Request
```

**REST APIs**

- Not something an application sends. Seeing it usually means a TLS certificate covers hosts that live on different servers.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_MISDIRECTED_REQUEST` (Symfony and Laravel)

<a id="422"></a>

### 422 Unprocessable Content

<sub>[RFC 9110, section 15.5.21](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.21) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#422)</sub>

The request is well-formed, but the content fails validation or business rules.

Also known as: Unprocessable Entity.

**When to use**

- Form and API validation errors: a missing field, a bad email, a password that is too short.
- Use `400` when the body cannot even be parsed.

```http
POST /api/register HTTP/1.1
Host: api.example.com
Accept: application/json
Content-Type: application/json

{"password": "secret"}

HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{
  "message": "The email field is required. (and 1 more error)",
  "errors": {
    "email": ["The email field is required."],
    "password": ["The password field must be at least 8 characters."]
  }
}
```

**REST APIs**

- Return every field error at once, keyed by field name, so a form can show them all.

**Laravel and PHP**

- A `ValidationException` (from `$request->validate()`, form requests or `Validator::validate()`) becomes `422` with `message` and `errors` exactly as in the example when the request expects JSON.
- Browser form submissions get a `302` back to the form instead, with the errors flashed to the session.
- Precognition validation failures are also `422`.
- HTTP client: `$response->unprocessableContent()` or `unprocessableEntity()`. Tests: `$response->assertUnprocessable()` and `assertJsonValidationErrors(['email'])`.

```php
public function register(Request $request)
{
    $data = $request->validate([
        'email' => ['required', 'email', 'unique:users'],
        'password' => ['required', 'min:8'],
    ]); // throws ValidationException: 422 for JSON, 302 back for forms

    return User::create($data); // 201
}
```

Constant: `Response::HTTP_UNPROCESSABLE_ENTITY` (Symfony and Laravel)

<a id="423"></a>

### 423 Locked

<sub>[RFC 4918](https://www.rfc-editor.org/rfc/rfc4918.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#423)</sub>

WebDAV: the resource is locked and cannot be changed right now.

**When to use**

- A WebDAV file locked by another user.
- Some APIs use it for records that are temporarily locked (an invoice being finalised).

```http
HTTP/1.1 423 Locked
Content-Type: application/json

{
  "message": "Password confirmation required."
}
```

**REST APIs**

- Outside WebDAV, `409 Conflict` is often clearer for "locked by another process".

**Laravel and PHP**

- The `password.confirm` middleware (`RequirePassword`) answers JSON requests with `423` and "Password confirmation required." when the password has not been confirmed recently; browser requests are redirected to the confirmation page.
- Symfony has `LockedHttpException`.

Constant: `Response::HTTP_LOCKED` (Symfony and Laravel)

<a id="424"></a>

### 424 Failed Dependency

<sub>[RFC 4918](https://www.rfc-editor.org/rfc/rfc4918.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#424)</sub>

WebDAV: this action failed because another action it depended on failed.

**When to use**

- Inside a WebDAV `207` response: one property update failed, so the others in the same `PROPPATCH` were not applied.
- Some batch APIs use it for items skipped because an earlier item failed.

```http
<d:propstat>
  <d:prop><d:displayname/></d:prop>
  <d:status>HTTP/1.1 424 Failed Dependency</d:status>
</d:propstat>
```

**REST APIs**

- Rare outside WebDAV.

**Laravel and PHP**

- Not thrown by Laravel. Tests: `$response->assertFailedDependency()`.

Constant: `Response::HTTP_FAILED_DEPENDENCY` (Symfony and Laravel)

<a id="425"></a>

### 425 Too Early

<sub>[RFC 8470](https://www.rfc-editor.org/rfc/rfc8470.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#425)</sub>

The server will not process a request that arrived in TLS 1.3 early data (0-RTT), because it could be replayed.

**When to use**

- A CDN or proxy forwards a 0-RTT request with an `Early-Data: 1` header, and the request is not safe to replay (for example a payment).
- The client retries after the TLS handshake completes.

```http
POST /api/payments HTTP/1.1
Host: api.example.com
Early-Data: 1

HTTP/1.1 425 Too Early
```

**REST APIs**

- Only relevant if 0-RTT is enabled somewhere in front of your app. Safe methods like `GET` are usually fine to serve early.

**Laravel and PHP**

- Not used by Laravel. Check `$request->header('Early-Data') === '1'` and `abort(425)` for unsafe endpoints if your CDN forwards 0-RTT.

Constant: `Response::HTTP_TOO_EARLY` (Symfony and Laravel)

<a id="426"></a>

### 426 Upgrade Required

<sub>[RFC 9110, section 15.5.22](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.22) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#426)</sub>

The server refuses the request over the current protocol and says which one to upgrade to in the `Upgrade` header.

**When to use**

- A WebSocket-only endpoint gets a plain HTTP request. Many WebSocket servers answer those with `426`.

```http
GET /socket HTTP/1.1
Host: ws.example.com

HTTP/1.1 426 Upgrade Required
Upgrade: websocket
Connection: Upgrade
```

**REST APIs**

- Do not use it to force HTTPS. Redirect with `301`/`308` and send HSTS instead.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_UPGRADE_REQUIRED` (Symfony and Laravel)

<a id="428"></a>

### 428 Precondition Required

<sub>[RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#428)</sub>

The server requires a conditional request (for example `If-Match`) for this change.

**When to use**

- Forcing clients to use optimistic concurrency so they cannot overwrite changes they have not seen.
- If the condition is sent but false, the answer is `412`.

```http
PUT /api/posts/42 HTTP/1.1
Host: api.example.com
Content-Type: application/json

{"title": "New title"}

HTTP/1.1 428 Precondition Required
Content-Type: application/json

{
  "message": "Send the post's ETag in an If-Match header."
}
```

**REST APIs**

- Return an `ETag` on every `GET` so clients have something to send back.

**Laravel and PHP**

- Not automatic. `abort_unless($request->hasHeader('If-Match'), 428)`. Symfony has `PreconditionRequiredHttpException`.

Constant: `Response::HTTP_PRECONDITION_REQUIRED` (Symfony and Laravel)

<a id="429"></a>

### 429 Too Many Requests

<sub>[RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#429)</sub>

The client is rate limited. `Retry-After` says when to try again.

**When to use**

- Per-user or per-IP request limits, login attempt limits, expensive endpoints.

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 42
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1797416442
Content-Type: application/json

{
  "message": "Too Many Attempts."
}
```

**REST APIs**

- Clients should back off and respect `Retry-After` instead of retrying in a tight loop.
- nginx `limit_req` rejects with `503` by default; set `limit_req_status 429;`.

**Laravel and PHP**

- The `throttle` middleware throws `ThrottleRequestsException`: `429` with "Too Many Attempts.", `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`. Successful responses carry the limit and remaining headers too.
- Laravel ships a default `429` error page. HTTP client: `$response->tooManyRequests()`. Tests: `$response->assertTooManyRequests()`.

```php
// AppServiceProvider::boot()
RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
});

// routes/api.php
Route::middleware('throttle:api')->group(function () {
    // ...
});
```

Constant: `Response::HTTP_TOO_MANY_REQUESTS` (Symfony and Laravel)

<a id="431"></a>

### 431 Request Header Fields Too Large

<sub>[RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#431)</sub>

The request headers, in total or a single one, are too large. Usually too many or too big cookies.

**When to use**

- Cookies piled up on a domain, a huge `Authorization` token, a giant `Referer`.

```http
GET / HTTP/1.1
Host: example.com
Cookie: (12 KB of cookies)

HTTP/1.1 431 Request Header Fields Too Large
Content-Type: text/html
```

**REST APIs**

- Fix it on the client side: clear the cookies for the domain, shorten tokens, stop storing data in cookies.

**Laravel and PHP**

- Comes from the server in front of Laravel. nginx does not send `431`: it answers `400` with "Request Header Or Cookie Too Large" (raise `large_client_header_buffers`). Node.js servers answer `431` (16 KB limit by default).

Constant: `Response::HTTP_REQUEST_HEADER_FIELDS_TOO_LARGE` (Symfony and Laravel)

<a id="451"></a>

### 451 Unavailable For Legal Reasons

<sub>[RFC 7725](https://www.rfc-editor.org/rfc/rfc7725.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#451)</sub>

Access is denied because of a legal demand, such as a court order or a government block. The number is a nod to Fahrenheit 451.

**When to use**

- Content blocked in a country, or taken down after a legal request.
- A `Link` header with `rel="blocked-by"` can name the entity that imposed the block.

```http
HTTP/1.1 451 Unavailable For Legal Reasons
Link: <https://authority.example.org>; rel="blocked-by"
Content-Type: text/html

<p>This content is not available in your country.</p>
```

**REST APIs**

- Use it instead of `403` or `404` when the reason is legal, so the block is visible and measurable.

**Laravel and PHP**

- Not used by Laravel. `abort(451)`.

Constant: `Response::HTTP_UNAVAILABLE_FOR_LEGAL_REASONS` (Symfony and Laravel)

## 5xx Server errors

The server failed to handle a valid request. Often temporary.

<a id="500"></a>

### 500 Internal Server Error

<sub>[RFC 9110, section 15.6.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.1) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#500)</sub>

Something unexpected broke on the server. The generic "it's our fault" error.

**When to use**

- Unhandled exceptions, fatal errors, bugs.
- Never for things the client did wrong: those are `4xx`.

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{
  "message": "Server Error"
}
```

**REST APIs**

- Do not leak stack traces, SQL or file paths in production. Log them with a request id and return that id so support can find the log line.
- Monitor the rate of `5xx` responses; clients should treat them as possibly retryable with backoff.

**Laravel and PHP**

- Any exception that is not an HTTP exception ends up as `500`. With `APP_DEBUG=false` the JSON body is `{"message": "Server Error"}` as in the example; with `APP_DEBUG=true` it adds the exception class, file, line and trace, so never enable debug in production.
- Laravel ships a default `500` error page. Publish the error views with `php artisan vendor:publish --tag=laravel-errors` to change them.
- Tests: `$response->assertInternalServerError()` or `assertServerError()` for any `5xx`.

Constant: `Response::HTTP_INTERNAL_SERVER_ERROR` (Symfony and Laravel)

<a id="501"></a>

### 501 Not Implemented

<sub>[RFC 9110, section 15.6.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.2) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#501)</sub>

The server does not support the functionality needed, typically an HTTP method it does not recognise at all.

**When to use**

- A request uses a method the server does not implement for any resource.
- If the method is known but not allowed on this URL, use `405`.

```http
PURGE /cache/home HTTP/1.1
Host: example.com

HTTP/1.1 501 Not Implemented
```

**REST APIs**

- Some APIs use it for endpoints that are planned but not built yet. It is cacheable by default, so be careful with that.

**Laravel and PHP**

- Not thrown by Laravel. `abort(501)` if you need it.

Constant: `Response::HTTP_NOT_IMPLEMENTED` (Symfony and Laravel)

<a id="502"></a>

### 502 Bad Gateway

<sub>[RFC 9110, section 15.6.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.3) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#502)</sub>

A gateway or proxy got an invalid response, or none at all, from the server behind it.

**When to use**

- Sent by proxies, load balancers and CDNs, not by your application.
- The upstream crashed, closed the connection, or answered with something that is not HTTP.

```http
HTTP/1.1 502 Bad Gateway
Server: nginx
Content-Type: text/html

<center><h1>502 Bad Gateway</h1></center>
```

**REST APIs**

- Usually safe to retry idempotent requests after a short delay.

**Laravel and PHP**

- With nginx and PHP-FPM, a `502` means nginx could not talk to PHP-FPM: the service is stopped, the socket path or port is wrong, or the worker crashed (look for "connect() failed" or "upstream prematurely closed connection" in the nginx error log).

Constant: `Response::HTTP_BAD_GATEWAY` (Symfony and Laravel)

<a id="503"></a>

### 503 Service Unavailable

<sub>[RFC 9110, section 15.6.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.4) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#503)</sub>

The server cannot handle the request right now because of maintenance or overload. It should work later.

**When to use**

- Planned maintenance, deploys, a dependency that is down, too much load.
- Add `Retry-After` (seconds or a date) when you know roughly how long.

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 600
Content-Type: application/json

{
  "message": "Down for maintenance. Back in about 10 minutes."
}
```

**REST APIs**

- Search engines treat a short `503` as temporary and come back, which makes it the right code for maintenance pages. A `200` maintenance page can get indexed.
- Health checks should return `503` when the instance cannot serve traffic, so the load balancer takes it out.

**Laravel and PHP**

- `php artisan down` answers every request with `503` (change it with `--status`). `--retry=600` adds the `Retry-After` header, `--secret` lets you bypass maintenance mode, and `php artisan up` ends it.
- Laravel ships a default `503` error page. Tests: `$response->assertServiceUnavailable()`.

```bash
php artisan down --retry=600 --secret="let-me-in"
# https://example.com/let-me-in sets a bypass cookie
php artisan up
```

Constant: `Response::HTTP_SERVICE_UNAVAILABLE` (Symfony and Laravel)

<a id="504"></a>

### 504 Gateway Timeout

<sub>[RFC 9110, section 15.6.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.5) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#504)</sub>

A gateway or proxy did not get a response from the server behind it in time.

**When to use**

- Sent by proxies and load balancers when the application is too slow.
- Fix the slow part (a query, an external API call) or move it to a queue and return `202`.

```http
HTTP/1.1 504 Gateway Time-out
Server: nginx
Content-Type: text/html
```

**REST APIs**

- The work may still finish on the server after the proxy gave up, so retrying a non-idempotent request can do it twice. Use idempotency keys for payments and orders.

**Laravel and PHP**

- With nginx and PHP-FPM, `fastcgi_read_timeout` (60s by default) decides when nginx gives up and sends `504`. PHP keeps running until `max_execution_time` or the FPM `request_terminate_timeout` stops it.
- Behind Cloudflare, a slow origin shows up as Cloudflare's own `524` instead.

Constant: `Response::HTTP_GATEWAY_TIMEOUT` (Symfony and Laravel)

<a id="505"></a>

### 505 HTTP Version Not Supported

<sub>[RFC 9110, section 15.6.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.6) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#505)</sub>

The server does not support the major HTTP version used in the request.

**When to use**

- A client speaks a protocol version the server refuses, for example a malformed or unknown version string.

```http
GET / HTTP/3.5
Host: example.com

HTTP/1.1 505 HTTP Version Not Supported
```

**REST APIs**

- Handled entirely by the web server.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_VERSION_NOT_SUPPORTED` (Symfony and Laravel)

<a id="506"></a>

### 506 Variant Also Negotiates

<sub>[RFC 2295](https://www.rfc-editor.org/rfc/rfc2295.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#506)</sub>

Server misconfiguration in transparent content negotiation: the chosen variant is itself set up to negotiate, which would loop.

**When to use**

- Only with the experimental transparent content negotiation of RFC 2295, which is barely used.

```http
HTTP/1.1 506 Variant Also Negotiates
```

**REST APIs**

- You will probably never see it.

**Laravel and PHP**

- Not used by Laravel. Symfony's constant carries an `_EXPERIMENTAL` suffix.

Constant: `Response::HTTP_VARIANT_ALSO_NEGOTIATES_EXPERIMENTAL` (Symfony and Laravel)

<a id="507"></a>

### 507 Insufficient Storage

<sub>[RFC 4918](https://www.rfc-editor.org/rfc/rfc4918.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#507)</sub>

WebDAV: the server cannot store what the request needs, for example the disk or quota is full.

**When to use**

- A WebDAV `PUT` or `COPY` when there is no space left.
- Some storage APIs use it when an account's quota is exhausted.

```http
HTTP/1.1 507 Insufficient Storage
Content-Type: application/json

{
  "message": "Your storage quota is full."
}
```

**REST APIs**

- For a user's quota, a `4xx` (such as `413` or `403` with a clear message) is often more accurate, since the client has to act.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_INSUFFICIENT_STORAGE` (Symfony and Laravel)

<a id="508"></a>

### 508 Loop Detected

<sub>[RFC 5842](https://www.rfc-editor.org/rfc/rfc5842.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#508)</sub>

WebDAV: the server hit an infinite loop while processing a request with `Depth: infinity`.

**When to use**

- WebDAV bindings that make a collection contain itself.

```http
HTTP/1.1 508 Loop Detected
```

**REST APIs**

- Not for redirect loops: browsers detect those themselves ("too many redirects").

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_LOOP_DETECTED` (Symfony and Laravel)

<a id="510"></a>

### 510 Not Extended

<sub>[RFC 2774](https://www.rfc-editor.org/rfc/rfc2774.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#510)</sub>

**Obsoleted** in the IANA registry.

The request needed an HTTP extension (RFC 2774) that it did not declare. Marked obsoleted in the IANA registry.

**When to use**

- Never. RFC 2774, the HTTP Extension Framework, was moved to Historic status.

```http
HTTP/1.1 510 Not Extended
```

**REST APIs**

- Do not send it.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_NOT_EXTENDED` (Symfony and Laravel)

<a id="511"></a>

### 511 Network Authentication Required

<sub>[RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html) · [permalink](https://asimcreative.github.io/http-status-codes-guide/#511)</sub>

The network (not the website) needs you to log in first, as with hotel or airport Wi-Fi captive portals.

**When to use**

- Sent by captive portals that intercept traffic, with a link to their login page.
- Origin servers must not send it.

```http
HTTP/1.1 511 Network Authentication Required
Content-Type: text/html

<html><body>
  <p>Please <a href="https://login.hotel-wifi.example/">log in</a> to use the network.</p>
</body></html>
```

**REST APIs**

- If your API clients see it, they are behind a captive portal, not talking to your server.

**Laravel and PHP**

- Not used by Laravel.

Constant: `Response::HTTP_NETWORK_AUTHENTICATION_REQUIRED` (Symfony and Laravel)

## Unofficial codes

Not in the IANA registry, but common in logs and error pages: Laravel's 419, nginx's 444 and 499, and Cloudflare's 52x codes.

<a id="419"></a>

### 419 Page Expired

<sub>Laravel · [permalink](https://asimcreative.github.io/http-status-codes-guide/#419)</sub>

**Unofficial.** Not in the IANA registry.

Laravel's code for a failed CSRF check: the form's token is missing or no longer matches the session.

**When to use**

- The session expired (default `SESSION_LIFETIME` is 120 minutes) and the user submits an old form.
- The request does not come from a page on the same origin (or arrives over plain `http`) and has no valid token: a form without `@csrf`, a JavaScript request without the `X-CSRF-TOKEN` or `X-XSRF-TOKEN` header, or a session cookie that is not sent (wrong domain, `Secure` cookie over `http`).

```http
POST /profile HTTP/1.1
Host: example.com
Accept: application/json
X-Requested-With: XMLHttpRequest

HTTP/1.1 419 unknown status
Content-Type: application/json

{
  "message": "CSRF token mismatch."
}
```

**REST APIs**

- Not an IANA code. Symfony, and so Laravel, has no reason phrase for it and sends `419 unknown status` over HTTP/1.1 (HTTP/2 drops reason phrases anyway).
- Token-authenticated APIs (`routes/api.php` with Sanctum tokens) do not use CSRF at all, so they never see `419`.

**Laravel and PHP**

- `TokenMismatchException` is turned into a `419` HTTP exception with "CSRF token mismatch.". Browser requests get the "Page Expired" error page Laravel ships.
- Since Laravel 13 the middleware (`PreventRequestForgery`) first looks at the `Sec-Fetch-Site` header. When it says `same-origin`, the token is not checked, so an expired form no longer gives `419` in a current browser over HTTPS. Laravel 12 and older always check the token.
- Exclude incoming webhooks from CSRF checks in `bootstrap/app.php`: `$middleware->preventRequestForgery(except: ['stripe/*']);` (`validateCsrfTokens()` in Laravel 11 and 12, deprecated since 13).
- SPAs using Sanctum cookie auth must call `GET /sanctum/csrf-cookie` first so the `XSRF-TOKEN` cookie exists.

```blade
<form method="POST" action="/profile">
    @csrf
    @method('PUT')
    ...
</form>
```

<a id="444"></a>

### 444 No Response

<sub>nginx · [permalink](https://asimcreative.github.io/http-status-codes-guide/#444)</sub>

**Unofficial.** Not in the IANA registry.

nginx-only: close the connection without sending anything. It only appears in nginx's access log.

**When to use**

- Dropping requests for unknown hosts, scanners and abusive bots without spending bytes on a reply.

```nginx
# nginx: drop requests that do not match a known server_name
server {
    listen 80 default_server;
    server_name _;
    return 444;
}

# the client sees no HTTP response at all:
# curl: (52) Empty reply from server
```

**REST APIs**

- Clients never receive a `444` status; they get a closed connection.

**Laravel and PHP**

- Configured in nginx, not Laravel.

<a id="499"></a>

### 499 Client Closed Request

<sub>nginx · [permalink](https://asimcreative.github.io/http-status-codes-guide/#499)</sub>

**Unofficial.** Not in the IANA registry.

nginx-only log code: the client closed the connection before nginx could send the response.

**When to use**

- Users who navigate away or cancel, mobile clients losing signal, and client or load balancer timeouts shorter than your response time.

```text
203.0.113.7 - - [16/Dec/2026:10:15:02 +0000] "GET /api/report HTTP/1.1" 499 0 "-" "curl/8.5.0"
```

**REST APIs**

- A spike of `499`s on one endpoint usually means it is too slow for its callers' timeouts.
- Clients never receive it: it is written to the access log only.

**Laravel and PHP**

- By default PHP keeps running after the client disconnects until it tries to send output, so slow work can still finish. Move long tasks to queues.
- `fastcgi_ignore_client_abort on;` in nginx keeps the FastCGI request running even when the client goes away.

<a id="520"></a>

### 520 Web Server Returned an Unknown Error

<sub>Cloudflare · [permalink](https://asimcreative.github.io/http-status-codes-guide/#520)</sub>

**Unofficial.** Not in the IANA registry.

Cloudflare-only: the origin sent something Cloudflare could not use, such as an empty reply, a reset connection or headers that are too large.

**When to use**

- The origin crashed mid-response, closed the connection, or sent oversized headers (often big cookies).

```http
HTTP/2 520
server: cloudflare
cf-ray: 8c2f1a9b7d3e4f50-AMS
content-type: text/html
```

**REST APIs**

- Check the origin's error logs at the time of the `cf-ray` id.

**Laravel and PHP**

- Look for PHP fatal errors or FPM worker crashes in the origin logs.

<a id="521"></a>

### 521 Web Server Is Down

<sub>Cloudflare · [permalink](https://asimcreative.github.io/http-status-codes-guide/#521)</sub>

**Unofficial.** Not in the IANA registry.

Cloudflare-only: the origin refused the connection.

**When to use**

- The web server is stopped, or a firewall blocks Cloudflare's IP ranges.

```http
HTTP/2 521
server: cloudflare
content-type: text/html
```

**REST APIs**

- Check that nginx or Apache is running and that the firewall allows Cloudflare's IPs on ports 80/443.

**Laravel and PHP**

- Not related to Laravel code: the web server itself is not accepting connections.

<a id="522"></a>

### 522 Connection Timed Out

<sub>Cloudflare · [permalink](https://asimcreative.github.io/http-status-codes-guide/#522)</sub>

**Unofficial.** Not in the IANA registry.

Cloudflare-only: Cloudflare could not establish a TCP connection to the origin in time.

**When to use**

- The origin is overloaded, a firewall silently drops Cloudflare's packets, or the DNS record points to the wrong IP.

```http
HTTP/2 522
server: cloudflare
content-type: text/html
```

**REST APIs**

- Different from `524`: here the connection never opened; with `524` it opened but no response came.

**Laravel and PHP**

- Not related to Laravel code. Check server load and firewall rules.

<a id="523"></a>

### 523 Origin Is Unreachable

<sub>Cloudflare · [permalink](https://asimcreative.github.io/http-status-codes-guide/#523)</sub>

**Unofficial.** Not in the IANA registry.

Cloudflare-only: Cloudflare cannot reach the origin at all, usually a DNS or routing problem.

**When to use**

- The origin IP in the DNS record changed or is wrong, or there is a network routing issue.

```http
HTTP/2 523
server: cloudflare
content-type: text/html
```

**REST APIs**

- Check the A/AAAA records in the Cloudflare dashboard.

**Laravel and PHP**

- Not related to Laravel code.

<a id="524"></a>

### 524 A Timeout Occurred

<sub>Cloudflare · [permalink](https://asimcreative.github.io/http-status-codes-guide/#524)</sub>

**Unofficial.** Not in the IANA registry.

Cloudflare-only: the connection to the origin worked, but no HTTP response arrived within Cloudflare's timeout (125 seconds by default).

**When to use**

- Long reports, imports or exports run inside a web request.

```http
HTTP/2 524
server: cloudflare
content-type: text/html
```

**REST APIs**

- Move the slow work to a background job and return `202 Accepted` with a status URL.

**Laravel and PHP**

- Dispatch a queued job instead of doing the work in the controller. The PHP script may keep running after Cloudflare gives up, so the work can still finish (or run twice if the user retries).

<a id="525"></a>

### 525 SSL Handshake Failed

<sub>Cloudflare · [permalink](https://asimcreative.github.io/http-status-codes-guide/#525)</sub>

**Unofficial.** Not in the IANA registry.

Cloudflare-only: the TLS handshake between Cloudflare and the origin failed.

**When to use**

- SSL mode is Full or Full (strict) but the origin has no certificate on port 443, does not support SNI, or shares no cipher suite with Cloudflare.

```http
HTTP/2 525
server: cloudflare
content-type: text/html
```

**REST APIs**

- Install a certificate on the origin (a Cloudflare Origin CA certificate works) and check that port 443 serves it.

**Laravel and PHP**

- Not related to Laravel code: fix the web server's TLS configuration.

<a id="526"></a>

### 526 Invalid SSL Certificate

<sub>Cloudflare · [permalink](https://asimcreative.github.io/http-status-codes-guide/#526)</sub>

**Unofficial.** Not in the IANA registry.

Cloudflare-only: with SSL mode Full (strict), the origin's certificate is not valid: expired, self-signed or for another hostname.

**When to use**

- An expired Let's Encrypt certificate on the origin, or a self-signed one with Full (strict).

```http
HTTP/2 526
server: cloudflare
content-type: text/html
```

**REST APIs**

- Renew the certificate, or use a Cloudflare Origin CA certificate, which Full (strict) accepts.

**Laravel and PHP**

- Not related to Laravel code.

---

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev). Code: MIT. Content: CC BY 4.0.
