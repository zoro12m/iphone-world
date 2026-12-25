/**
 * A page may not read or set some headers, such as cookies. The shop's Worker has to, so inside the trial its requests and answers
 * carry headers of their own. This file has to be loaded before the Worker.
 */
const { Request: PageRequest, Response: PageResponse } = globalThis;
const own = (it, headers) => Object.defineProperty(it, 'headers', { value: headers });

globalThis.Response = class Response extends PageResponse {
  constructor(body, init = {}) {
    super(body, { status: init.status ?? 200, statusText: init.statusText ?? '' });
    const headers = new Headers(init.headers), type = Reflect.get(PageResponse.prototype, 'headers', this).get('Content-Type');
    if (type && !headers.has('Content-Type')) headers.set('Content-Type', type);
    own(this, headers);
  }
  clone() { const copy = super.clone(); return new globalThis.Response(copy.body, { status: this.status, statusText: this.statusText, headers: this.headers }); }
  static json(data, init = {}) { const headers = new Headers(init.headers); if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json'); return new globalThis.Response(JSON.stringify(data), { ...init, headers }); }
  static redirect(url, status = 302) { return new globalThis.Response(null, { status, headers: { Location: String(url) } }); }
};
globalThis.Request = class Request extends PageRequest {
  constructor(input, init = {}) {
    super(input, init.body && !init.duplex ? { ...init, duplex: 'half' } : init);
    own(this, new Headers(init.headers ?? (input instanceof PageRequest ? input.headers : undefined)));
  }
  clone() { return new globalThis.Request(super.clone(), { headers: this.headers }); }
};
globalThis.process ??= { env: {} };
