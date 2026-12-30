/** True while a user is logged in: the plain-text draft copy must not be written then. */
let on = false;
export const setSecure = (v: boolean) => { on = v; };
export const isSecure = () => on;
