// Refresh-token cookie options. `secure` follows the protocol of FRONTEND_ORIGIN so the
// same build works on HTTP (e.g. a VPS without TLS) and HTTPS (browsers drop Secure
// cookies on plain HTTP).
export function buildCookieOptions(frontendOrigin) {
  return {httpOnly:true,secure:String(frontendOrigin).startsWith('https://'),sameSite:'strict',path:'/api/auth'};
}
