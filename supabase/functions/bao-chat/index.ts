import { createBaoHandler } from '../_shared/bao.mjs';
Deno.serve(createBaoHandler({env: (name: string) => Deno.env.get(name)}));
