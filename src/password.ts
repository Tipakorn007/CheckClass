export function validPassword(password: string): boolean {
  return password.length >= 8 && Buffer.byteLength(password) <= 72;
}
