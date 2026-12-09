import { createPassportHandler } from '../_shared/passport.mjs';
Deno.serve(createPassportHandler({env: (name: string) => Deno.env.get(name)}));
