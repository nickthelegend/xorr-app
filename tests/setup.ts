import '@testing-library/jest-dom';

// Patch fetch for Node.js (vitest runs in Node, not the browser)
import { fetch, Headers, Request, Response } from 'undici';
global.fetch    = fetch as any;
global.Headers  = Headers as any;
global.Request  = Request as any;
global.Response = Response as any;
