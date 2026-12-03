/** Internal Supabase Auth identifier. It is generated only on the server; customers/admins use usernames in the UI. */
export const usernameIdentity = (username: string) => `${username.trim().toLowerCase()}@accounts.parniestore.invalid`;
